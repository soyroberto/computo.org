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
fetch() { test -s "$2" || curl -fL --retry 3 "$1" -o "$2"; }
fetch https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.8.12.tar.xz linux-6.8.12.tar.xz
fetch https://musl.libc.org/releases/musl-1.2.5.tar.gz musl-1.2.5.tar.gz
fetch https://busybox.net/downloads/busybox-1.36.1.tar.bz2 busybox-1.36.1.tar.bz2
sha256sum -c "$ASSETS/SHA256SUMS.sources"
runlog() {
    local name=$1; shift
    echo "[$(date -u +%FT%TZ)] START $name"
    "$@" > "$BUILD/$name.log" 2>&1 &
    local pid=$!
    while kill -0 "$pid" 2>/dev/null; do
        sleep 15
        if kill -0 "$pid" 2>/dev/null; then echo "[$(date -u +%FT%TZ)] $name compiling... $(tail -1 "$BUILD/$name.log")"; fi
    done
    if ! wait "$pid"; then tail -90 "$BUILD/$name.log"; return 1; fi
    echo "[$(date -u +%FT%TZ)] DONE $name"
}
if ! test -d linux-6.8.12; then runlog expanded-kernel-extract tar xf linux-6.8.12.tar.xz; fi
if ! test -d musl-1.2.5; then tar xf musl-1.2.5.tar.gz; fi
cd musl-1.2.5
CC="${CROSS_COMPILE}gcc" AR="${CROSS_COMPILE}ar" RANLIB="${CROSS_COMPILE}ranlib" CFLAGS='-Os -march=i486 -mtune=generic -fcf-protection=none' ./configure --target=i486-linux-musl --prefix="$BUILD/musl" --disable-shared > "$BUILD/expanded-musl-configure.log" 2>&1
runlog expanded-musl make -j"$JOBS"
make install >> "$BUILD/expanded-musl.log" 2>&1
cd "$BUILD/linux-6.8.12"
# Only sanitized UAPI Linux headers, never the cross toolchain's glibc headers.
# 'headers' performs the same sanitization as headers_install; copy manually because
# headers_install's final copying stage requires rsync, absent in this environment.
runlog expanded-linux-headers make ARCH=x86 CROSS_COMPILE="$CROSS_COMPILE" headers
cp -a usr/include/linux usr/include/asm usr/include/asm-generic "$BUILD/musl/include/"
cd "$BUILD"
BB="$BUILD/busybox-expanded-1.36.1"
if ! test -d "$BB"; then mkdir -p "$BB"; tar xf busybox-1.36.1.tar.bz2 -C "$BB" --strip-components=1; fi
cd "$BB"
make defconfig > "$BUILD/expanded-busybox-configure.log" 2>&1
python3 "$ASSETS/configure-busybox.py"
make oldconfig < <(yes '') >> "$BUILD/expanded-busybox-configure.log" 2>&1
runlog expanded-busybox make -j"$JOBS" ARCH=i386 CROSS_COMPILE="$CROSS_COMPILE" CC="$BUILD/musl/bin/musl-gcc"
cp .config "$ASSETS/config-busybox.txt"
"${CROSS_COMPILE}strip" busybox
file busybox | tee "$ASSETS/busybox-file.txt"
"${CROSS_COMPILE}readelf" -l busybox > "$ASSETS/busybox-program-headers.txt"
ROOT="$BUILD/rootfs-expanded"
rm -rf "$ROOT"
mkdir -p "$ROOT"/{bin,dev,etc,proc,sys,tmp,root}
make CONFIG_PREFIX="$ROOT" ARCH=i386 CROSS_COMPILE="$CROSS_COMPILE" CC="$BUILD/musl/bin/musl-gcc" install >> "$BUILD/expanded-busybox.log" 2>&1
cp "$ASSETS/init" "$ROOT/init"; chmod 755 "$ROOT/init"
printf 'root:x:0:0:root:/root:/bin/sh\n' > "$ROOT/etc/passwd"
printf 'root:x:0:\n' > "$ROOT/etc/group"
cp "$ASSETS/banner" "$ROOT/usr/bin/banner"; chmod 755 "$ROOT/usr/bin/banner"
cp "$ASSETS/banner.awk" "$ROOT/etc/banner.awk"
cd "$BUILD"
python3 - <<'PY'
from pathlib import Path
root=Path('rootfs-expanded').resolve()
lines=[]
for p in sorted(root.rglob('*')):
    rel='/'+str(p.relative_to(root))
    if p.is_symlink(): lines.append(f'slink {rel} {p.readlink()} 777 0 0')
    elif p.is_dir(): lines.append(f'dir {rel} {p.stat().st_mode & 0o777:o} 0 0')
    elif p.is_file(): lines.append(f'file {rel} {p} {p.stat().st_mode & 0o777:o} 0 0')
lines += ['nod /dev/console 600 0 0 c 5 1','nod /dev/ttyS0 600 0 0 c 4 64','nod /dev/null 666 0 0 c 1 3']
Path('initramfs-expanded.list').write_text('\n'.join(lines)+'\n')
PY
cp initramfs-expanded.list "$ASSETS/initramfs.list"
cd "$BUILD/linux-6.8.12"
if grep -q 'select DEBUG_KERNEL' init/Kconfig; then patch -p1 < "$ASSETS/linux-minimal-config.patch"; fi
# Preserve the proven minimal kernel configuration; only change embedded archive path.
cp "$ASSETS/config-linux.txt" .config
scripts/config --set-str INITRAMFS_SOURCE "$BUILD/initramfs-expanded.list"
# Optional educational IPv4 through v86's fetch adapter; no NAT or external relay.
# NE2K_PCI builds both ne2k-pci.o and 8390.o: upstream has no CONFIG_8390 symbol.
for sym in NET INET UNIX PCI PCI_DIRECT NETDEVICES ETHERNET NET_VENDOR_NATSEMI NET_VENDOR_8390 NET_VENDOR_REALTEK NE2K_PCI; do scripts/config --enable "$sym"; done
for sym in IPV6 NETFILTER IP_MULTICAST IP_ADVANCED_ROUTER IP_PNP NET_SCHED WIRELESS WLAN BT CAN NFC HAMRADIO NET_VENDOR_INTEL E100 E1000 E1000E R8169 8139CP 8139TOO VIRTIO_NET BLOCK MODULES; do scripts/config --disable "$sym"; done
make ARCH=x86 CROSS_COMPILE="$CROSS_COMPILE" olddefconfig > "$BUILD/expanded-kernel-configure.log" 2>&1
grep -q '^CONFIG_X86_32=y$' .config
grep -q '^CONFIG_M486=y$' .config
grep -q '^CONFIG_SERIAL_8250_CONSOLE=y$' .config
for sym in NET INET UNIX PCI NETDEVICES ETHERNET NET_VENDOR_REALTEK NE2K_PCI; do grep -q "^CONFIG_${sym}=y$" .config; done
if grep -Eq '^CONFIG_(BLOCK|MODULES|IPV6|USB_SUPPORT|DEBUG_KERNEL|VIRTIO_CONSOLE)=y$' .config; then echo 'Unsafe or nonminimal kernel config' >&2; exit 1; fi
cp .config "$ASSETS/config-linux.txt"
runlog expanded-kernel make -j"$JOBS" ARCH=x86 CROSS_COMPILE="$CROSS_COMPILE" bzImage
cp arch/x86/boot/bzImage "$ASSETS/linux-6.8.12-i486-bzImage.bin"
test "$(stat -c%s "$ASSETS/linux-6.8.12-i486-bzImage.bin")" -lt 26214400
cp COPYING "$ASSETS/licenses/Linux-COPYING.txt"
cp LICENSES/preferred/GPL-2.0 "$ASSETS/licenses/Linux-GPL-2.0.txt"
cp LICENSES/exceptions/Linux-syscall-note "$ASSETS/licenses/Linux-syscall-note.txt"
cp "$BB/LICENSE" "$ASSETS/licenses/BusyBox-LICENSE.txt"
cp "$BUILD/musl-1.2.5/COPYRIGHT" "$ASSETS/licenses/musl-COPYRIGHT.txt"
cp "$BUILD/musl-1.2.5.tar.gz" "$BUILD/busybox-1.36.1.tar.bz2" "$ASSETS/sources/"
split -b 20M -d -a 2 "$BUILD/linux-6.8.12.tar.xz" "$ASSETS/sources/linux-6.8.12.tar.xz.part-"
for f in config-linux.txt config-busybox.txt config-linux-base.txt build.sh configure-busybox.py init initramfs.list linux-minimal-config.patch SHA256SUMS.sources validate.py validate-ne2k.py finalize-manifest.py banner banner.awk; do cp "$ASSETS/$f" "$ASSETS/sources/"; done
cd "$ASSETS"
# Applet catalog and smoke tests are executed INSIDE QEMU's i486 guest.
runlog expanded-qemu-64 python3 "$ASSETS/validate.py"
runlog expanded-qemu-ne2k python3 "$ASSETS/validate-ne2k.py"
python3 "$ASSETS/finalize-manifest.py"
find . -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS
printf '\nREADY\n'; ls -lh linux-6.8.12-i486-bzImage.bin; sha256sum linux-6.8.12-i486-bzImage.bin
