#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C TZ=UTC SOURCE_DATE_EPOCH=1716508800
export KBUILD_BUILD_TIMESTAMP='2024-05-24 00:00:00 UTC' KBUILD_BUILD_USER=linux-minimal KBUILD_BUILD_HOST=reproducible KBUILD_BUILD_VERSION=1
ASSETS=$(cd -- "$(dirname -- "$0")" && pwd)
BUILD=${BUILD:-/home/ubuntu/linux-minimal-build}
JOBS=${JOBS:-6}
CROSS_COMPILE=${CROSS_COMPILE:-i686-linux-gnu-}
mkdir -p "$BUILD" "$ASSETS/sources" "$ASSETS/licenses"
cd "$BUILD"
# Sources are unmodified upstream releases. SHA256SUMS.sources pins downloaded bytes.
fetch() { test -s "$2" || curl -fL --retry 3 "$1" -o "$2"; }
fetch https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.8.12.tar.xz linux-6.8.12.tar.xz
fetch https://musl.libc.org/releases/musl-1.2.5.tar.gz musl-1.2.5.tar.gz
fetch https://busybox.net/downloads/busybox-1.36.1.tar.bz2 busybox-1.36.1.tar.bz2
if test -f "$ASSETS/SHA256SUMS.sources"; then sha256sum -c "$ASSETS/SHA256SUMS.sources"; fi
sha256sum linux-6.8.12.tar.xz musl-1.2.5.tar.gz busybox-1.36.1.tar.bz2 > "$ASSETS/SHA256SUMS.sources"
runlog() {
    local name=$1; shift
    echo "[$(date -u +%FT%TZ)] START $name"
    "$@" > "$BUILD/$name.log" 2>&1 &
    local pid=$!
    while kill -0 "$pid" 2>/dev/null; do
        sleep 15
        if kill -0 "$pid" 2>/dev/null; then echo "[$(date -u +%FT%TZ)] $name compiling... $(tail -1 "$BUILD/$name.log")"; fi
    done
    if ! wait "$pid"; then tail -70 "$BUILD/$name.log"; return 1; fi
    echo "[$(date -u +%FT%TZ)] DONE $name"
}
if ! test -d musl-1.2.5; then tar xf musl-1.2.5.tar.gz; fi
cd musl-1.2.5
CC="${CROSS_COMPILE}gcc" AR="${CROSS_COMPILE}ar" RANLIB="${CROSS_COMPILE}ranlib" CFLAGS='-Os -march=i486 -mtune=generic -fcf-protection=none' ./configure --target=i486-linux-musl --prefix="$BUILD/musl" --disable-shared > "$BUILD/musl-configure.log" 2>&1
runlog musl make -j"$JOBS"
make install >> "$BUILD/musl.log" 2>&1
cd "$BUILD"
if ! test -d busybox-1.36.1; then tar xf busybox-1.36.1.tar.bz2; fi
cd busybox-1.36.1
make allnoconfig > "$BUILD/busybox-configure.log" 2>&1
python3 - <<'PY'
from pathlib import Path
p=Path('.config'); s=p.read_text()
on='STATIC ASH ASH_JOB_CONTROL ASH_ALIAS ASH_GETOPTS ASH_BUILTIN_ECHO ASH_BUILTIN_PRINTF ASH_BUILTIN_TEST ASH_OPTIMIZE_FOR_SIZE SH_IS_ASH FEATURE_SH_MATH FEATURE_SH_MATH_64 FEATURE_EDITING FEATURE_EDITING_FANCY_PROMPT FEATURE_TAB_COMPLETION UNAME PWD LS MKDIR PRINTF CAT GREP WC PS STTY SLEEP KILL RM TEST TEST1 TEST2 ECHO MOUNT UMOUNT CHMOD MKNOD SETSID CTTYHACK ENV TRUE FALSE HEAD TAIL SED CLEAR DMESG UPTIME FREE FEATURE_LS_FILETYPES FEATURE_LS_TIMESTAMPS FEATURE_LS_USERNAME FEATURE_LS_SORTFILES FEATURE_LS_RECURSIVE FEATURE_PS_LONG FEATURE_MOUNT_FLAGS'.split()
import re
on += ['LFS', 'BUSYBOX', 'SHOW_USAGE', 'FEATURE_VERBOSE_USAGE', 'FEATURE_FANCY_HEAD']
for k in on:
    s=re.sub(rf'^(?:# CONFIG_{k} is not set|CONFIG_{k}=.*)$',f'CONFIG_{k}=y',s,flags=re.M)
s=re.sub(r'^CONFIG_SH_IS_NONE=y$', '# CONFIG_SH_IS_NONE is not set', s, flags=re.M)
s=re.sub(r'^CONFIG_EXTRA_CFLAGS=.*$', 'CONFIG_EXTRA_CFLAGS="-Os -march=i486 -mtune=generic -fcf-protection=none"',s,flags=re.M)
p.write_text(s)
PY
make oldconfig < <(yes '') >> "$BUILD/busybox-configure.log" 2>&1
runlog busybox make -j"$JOBS" ARCH=i386 CROSS_COMPILE="$CROSS_COMPILE" CC="$BUILD/musl/bin/musl-gcc"
cp .config "$ASSETS/config-busybox.txt"
"${CROSS_COMPILE}strip" busybox
file busybox | tee "$ASSETS/busybox-file.txt"
"${CROSS_COMPILE}readelf" -l busybox > "$ASSETS/busybox-program-headers.txt"
ROOT="$BUILD/rootfs"
mkdir -p "$ROOT"/{bin,dev,etc,proc,sys,tmp,root}
make CONFIG_PREFIX="$ROOT" ARCH=i386 CROSS_COMPILE="$CROSS_COMPILE" CC="$BUILD/musl/bin/musl-gcc" install >> "$BUILD/busybox.log" 2>&1
cp "$ASSETS/init" "$ROOT/init"; chmod 755 "$ROOT/init"
printf 'root:x:0:0:root:/root:/bin/sh\n' > "$ROOT/etc/passwd"
printf 'root:x:0:\n' > "$ROOT/etc/group"
# Preserve root ownership independently of the host user's UID, using gen_init_cpio's manifest.
cd "$BUILD"
python3 - <<'PY'
from pathlib import Path
root=Path('rootfs').resolve()
lines=[]
for p in sorted(root.rglob('*')):
    rel='/'+str(p.relative_to(root))
    if p.is_symlink(): lines.append(f'slink {rel} {p.readlink()} 777 0 0')
    elif p.is_dir(): lines.append(f'dir {rel} {p.stat().st_mode & 0o777:o} 0 0')
    elif p.is_file(): lines.append(f'file {rel} {p} {p.stat().st_mode & 0o777:o} 0 0')
lines += ['nod /dev/console 600 0 0 c 5 1','nod /dev/ttyS0 600 0 0 c 4 64','nod /dev/null 666 0 0 c 1 3']
Path('initramfs.list').write_text('\n'.join(lines)+'\n')
PY
cp initramfs.list "$ASSETS/initramfs.list"
if ! test -d linux-6.8.12; then runlog kernel-extract tar xf linux-6.8.12.tar.xz; fi
cd linux-6.8.12
if grep -q 'select DEBUG_KERNEL' init/Kconfig; then patch -p1 < "$ASSETS/linux-minimal-config.patch"; fi
cp "$ASSETS/config-linux-base.txt" .config
# Use the supplied upstream i386 config as the base, but remove entire unneeded subsystems.
for sym in 64BIT X86_64 SMP X86_EXTENDED_PLATFORM M686 HIGHMEM4G HIGHMEM64G X86_PAE X86_CMOV X86_CMPXCHG64 X86_MSR X86_CPUID X86_PAT MTRR MICROCODE X86_IOPL_IOPERM X86_UMIP HPET_TIMER X86_ACPI_CPUFREQ X86_INTEL_PSTATE CPU_FREQ CPU_IDLE ACPI PCI ISA EISA PNP PCMCIA PCCARD HOTPLUG_CPU NUMA NET NETDEVICES WLAN WIRELESS BT CAN NFC HAMRADIO MODULES MODVERSIONS BLOCK BLK_DEV MD ATA SCSI MMC MTD NVME_CORE VIRTIO_MENU VHOST_MENU USB_SUPPORT FIREWIRE INPUT HID I2C SPI SOUND SND DRM FB VT VGA_CONSOLE VIDEO_DEV MEDIA_SUPPORT RC_CORE POWER_SUPPLY HWMON THERMAL WATCHDOG REGULATOR RTC_CLASS NVMEM DAX PM SUSPEND HIBERNATION KEXEC KEXEC_FILE CRASH_DUMP PERF_EVENTS FTRACE KPROBES UPROBES BPF_SYSCALL BPF KALLSYMS KALLSYMS_ALL DEBUG_KERNEL DEBUG_INFO DEBUG_FS DEBUG_MISC MAGIC_SYSRQ SCHED_DEBUG SCHEDSTATS STACKTRACE LOCKDEP PROVE_LOCKING LATENCYTOP GCOV_KERNEL KASAN KCSAN KFENCE UBSAN SECURITY SELINUX SECURITY_SELINUX SECURITY_APPARMOR IMA EVM INTEGRITY AUDIT NAMESPACES CGROUPS CHECKPOINT_RESTORE COMPAT_32 USELIB COREDUMP ELF_CORE AIO IO_URING USERFAULTFD MEMBARRIER RSEQ CACHESTAT_SYSCALL FUSE_FS OVERLAY_FS EXT4_FS EXT2_FS EXT3_FS BTRFS_FS XFS_FS F2FS_FS NFS_FS NFSD CIFS SMB_SERVER 9P_FS FAT_FS VFAT_FS MSDOS_FS ISO9660_FS UDF_FS SQUASHFS CRAMFS JFFS2_FS UBIFS_FS HUGETLBFS HUGETLB_PAGE QUOTA DNOTIFY INOTIFY_USER FANOTIFY X86_VSYSCALL_EMULATION EFI EFI_STUB EFI_MIXED LOCALVERSION_AUTO BUILD_SALT COMPILE_TEST WERROR RD_BZIP2 RD_LZMA RD_XZ RD_LZO RD_LZ4 RD_ZSTD FW_LOADER EXTRA_FIRMWARE; do scripts/config --disable "$sym"; done
for sym in EXPERT EMBEDDED M486 NOHIGHMEM CC_OPTIMIZE_FOR_SIZE KERNEL_GZIP BLK_DEV_INITRD RD_GZIP INITRAMFS_COMPRESSION_GZIP TTY SERIAL_8250 SERIAL_8250_CONSOLE SERIAL_EARLYCON DEVTMPFS DEVTMPFS_MOUNT UNIX98_PTYS BINFMT_ELF BINFMT_SCRIPT PROC_FS SYSFS TMPFS TMPFS_POSIX_ACL PRINTK MULTIUSER FUTEX EPOLL POSIX_TIMERS SHMEM; do scripts/config --enable "$sym"; done
scripts/config --disable CC_OPTIMIZE_FOR_PERFORMANCE --disable KERNEL_XZ --disable KERNEL_ZSTD --disable KERNEL_LZ4 --disable M586 --disable M586TSC --disable M586MMX --disable MGEODEGX1 --disable MGEODE_LX --disable MK6 --disable MK7 --disable MK8 --disable MPENTIUMII --disable MPENTIUMIII --disable MPENTIUMM --disable MPENTIUM4 --disable MCORE2 --disable MATOM
scripts/config --set-str LOCALVERSION '' --set-str BUILD_SALT '' --set-str INITRAMFS_SOURCE "$BUILD/initramfs.list" --set-val INITRAMFS_ROOT_UID 0 --set-val INITRAMFS_ROOT_GID 0 --set-val SERIAL_8250_NR_UARTS 1 --set-val SERIAL_8250_RUNTIME_UARTS 1 --set-val LOG_BUF_SHIFT 14
scripts/config --disable DEBUG_KERNEL --disable DEBUG_MEMORY_INIT --disable DEBUG_BUGVERBOSE --disable VIRTIO_CONSOLE --disable VIRTIO --disable VIRTIO_ANCHOR --disable PERF_EVENTS_AMD_UNCORE
make ARCH=x86 CROSS_COMPILE="$CROSS_COMPILE" olddefconfig > "$BUILD/kernel-configure.log" 2>&1
cp .config "$ASSETS/config-linux.txt"
# Fail rather than silently producing the wrong architecture or introducing networking/disks.
grep -q '^CONFIG_X86_32=y$' .config
grep -q '^CONFIG_M486=y$' .config
grep -q '^CONFIG_SERIAL_8250_CONSOLE=y$' .config
if grep -Eq '^CONFIG_(NET|BLOCK|MODULES|PCI|USB_SUPPORT|DEBUG_KERNEL|VIRTIO_CONSOLE)=y$' .config; then echo 'Unsafe or nonminimal kernel config' >&2; exit 1; fi
runlog kernel make -j"$JOBS" ARCH=x86 CROSS_COMPILE="$CROSS_COMPILE" bzImage
cp arch/x86/boot/bzImage "$ASSETS/linux-6.8.12-i486-bzImage.bin"
test "$(stat -c%s "$ASSETS/linux-6.8.12-i486-bzImage.bin")" -lt 26214400
cp COPYING "$ASSETS/licenses/Linux-COPYING.txt"
cp LICENSES/preferred/GPL-2.0 "$ASSETS/licenses/Linux-GPL-2.0.txt"
cp LICENSES/exceptions/Linux-syscall-note "$ASSETS/licenses/Linux-syscall-note.txt"
cp "$BUILD/busybox-1.36.1/LICENSE" "$ASSETS/licenses/BusyBox-LICENSE.txt"
cp "$BUILD/musl-1.2.5/COPYRIGHT" "$ASSETS/licenses/musl-COPYRIGHT.txt"
cp "$BUILD/musl-1.2.5.tar.gz" "$BUILD/busybox-1.36.1.tar.bz2" "$ASSETS/sources/"
split -b 20M -d -a 2 "$BUILD/linux-6.8.12.tar.xz" "$ASSETS/sources/linux-6.8.12.tar.xz.part-"
cp "$ASSETS/config-linux.txt" "$ASSETS/config-busybox.txt" "$ASSETS/config-linux-base.txt" "$ASSETS/build.sh" "$ASSETS/init" "$ASSETS/initramfs.list" "$ASSETS/linux-minimal-config.patch" "$ASSETS/SHA256SUMS.sources" "$ASSETS/sources/"
cd "$ASSETS"
find . -type f ! -name SHA256SUMS ! -name 'validation*' -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS
printf '\nREADY\n'; ls -lh linux-6.8.12-i486-bzImage.bin sources/*; sha256sum linux-6.8.12-i486-bzImage.bin
