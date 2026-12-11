#!/usr/bin/env python3
"""Pruebas dentro de QEMU TCG/i486, sin red/discos, y catálogo real de applets."""
import os, re, selectors, subprocess, time, json, hashlib
from pathlib import Path
A=Path(__file__).resolve().parent
ram=int(os.environ.get('RAM_MB','64'))
cmd=['qemu-system-i386','-machine','pc','-cpu','486','-accel','tcg','-m',str(ram),'-kernel',str(A/'linux-6.8.12-i486-bzImage.bin'),'-append','console=ttyS0,115200 loglevel=3 panic=-1 rdinit=/init','-nodefaults','-no-reboot','-nic','none','-display','none','-monitor','none','-serial','stdio']
p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
s=selectors.DefaultSelector(); s.register(p.stdout,selectors.EVENT_READ)
transcript=bytearray(); tests=[]
def wait(pattern=rb'(?:^|\r?\n)# ',timeout=120):
    data=bytearray(); until=time.monotonic()+timeout
    while time.monotonic()<until:
        if s.select(min(1,max(0,until-time.monotonic()))):
            b=os.read(p.stdout.fileno(),65536)
            if not b: raise RuntimeError(f'QEMU exited {p.poll()}: {data.decode(errors="replace")}')
            transcript.extend(b); data.extend(b)
            if re.search(pattern,data): return data.decode(errors='replace')
        if p.poll() is not None: raise RuntimeError(f'QEMU exited {p.poll()}')
    raise TimeoutError(data.decode(errors='replace'))
def send(command,timeout=30):
    marker='__COMMAND_FINISHED__'
    p.stdin.write((command+"; printf '\\n"+marker+"\\n'\n").encode()); p.stdin.flush()
    return wait(pattern=rb'\r?\n__COMMAND_FINISHED__\r?\n# ',timeout=timeout)
def test(name,command,required=(),timeout=30):
    r=send(command,timeout)
    assert all(x in r for x in required),(name,r)
    tests.append({'test':name,'passed':True,'output':r})
    print('PASS '+name,flush=True)
    return r
try:
    wait(timeout=180)
    tests.append({'test':'boot serial root prompt','passed':True})
    test('uname and root cwd',"printf 'VERSION='; uname -r; printf 'ARCH='; uname -m; printf 'PWD='; pwd",('VERSION=6.8.12\r\n','ARCH=i486\r\n','PWD=/root\r\n'))
    r=test('exact BusyBox applet catalog',"printf '\\n__APPLET_BEGIN__\\n'; busybox --list; printf '__APPLET_END__\\n'")
    m=re.search(r'\r?\n__APPLET_BEGIN__\r?\n(.*?)\r?\n__APPLET_END__\r?\n',r,re.S)
    assert m,r
    applets=m.group(1).replace('\r','').splitlines()
    assert len(applets)>150 and len(set(applets))==len(applets),applets
    required={'vi','awk','find','tar','gzip','sha256sum','cp','mv','sort','cal','date','seq','yes','timeout','ifconfig','route','wget','nslookup'}
    assert required.issubset(applets),required-set(applets)
    assert not {'insmod','modprobe','httpd','telnetd','ftpd','sendmail','lpd','fdisk','lspci'} & set(applets)
    (A/'applets.txt').write_text('\n'.join(applets)+'\n')
    (A/'commands.json').write_text(json.dumps(sorted(set(applets)|{'banner','busybox'}),ensure_ascii=False,indent=2)+'\n')
    tests[-1]['applet_count']=len(applets)
    r=test('banner COMPUTO large ASCII',"printf '\\n__BANNER_BEGIN__\\n'; banner COMPUTO; printf '__BANNER_END__\\n'")
    m=re.search(r'\r?\n__BANNER_BEGIN__\r?\n(.*?)\r?\n__BANNER_END__\r?\n',r,re.S)
    assert m,r
    banner=m.group(1).replace('\r','')+'\n'
    assert len(banner.splitlines())==7 and sum(c=='#' for c in banner)>75,banner
    (A/'banner-COMPUTO.txt').write_text(banner)
    test('cp mv awk sort find',"mkdir -p /tmp/smoke; printf 'pear 3\\napple 1\\npear 2\\n' > /tmp/smoke/in; cp /tmp/smoke/in /tmp/smoke/copy; mv /tmp/smoke/copy /tmp/smoke/moved; cmp /tmp/smoke/in /tmp/smoke/moved && printf 'COPY_MOVE_OK\\n'; awk '{s+=$2} END {print \"AWK_SUM=\" s}' /tmp/smoke/moved; sort /tmp/smoke/moved; find /tmp/smoke -type f -name moved",('COPY_MOVE_OK\r\n','AWK_SUM=6\r\n','apple 1\r\n','/tmp/smoke/moved\r\n'))
    digest=hashlib.sha256(b'pear 3\napple 1\npear 2\n').hexdigest()
    test('tar gzip sha256sum round trip',"cd /tmp/smoke; tar cf archive.tar in moved; gzip archive.tar; mkdir unpack; gzip -dc archive.tar.gz | tar xf - -C unpack; cmp in unpack/in && printf 'TAR_GZIP_OK\\n'; sha256sum unpack/in; cd /root",('TAR_GZIP_OK\r\n',digest+'  unpack/in\r\n'))
    test('vi help',"vi -h 2>&1; printf 'VI_HELP_DONE\\n'",('Usage: vi','VI_HELP_DONE\r\n'))
    test('vi actual edit',"printf 'before\\n' > /tmp/smoke/edit; vi -c '%s/before/after/' -c 'wq' /tmp/smoke/edit; cat /tmp/smoke/edit",('after\r\n',))
    test('cal date seq yes timeout hashes',"cal 5 2024; date -u +%Y; seq 1 3; yes COMPUTO | head -n 2; timeout 1 sleep 5; printf 'TIMEOUT_RC=%s\\n' \"$?\"; printf abc | md5sum; printf abc | sha1sum; printf abc | sha512sum",('May 2024','TIMEOUT_RC=143\r\n','900150983cd24fb0d6963f7d28e17f72','a9993e364706816aba3e25717850c26c9cd0d89d'))
    test('proc mounts ps stty offline without NIC or block',"mount; ps; stty size; test -e /proc/net && printf 'NETWORK_CAPABLE\\n'; test ! -d /sys/class/net/eth0 && printf 'NO_ETH0_OFFLINE\\n'; test ! -e /sys/block && printf 'NO_BLOCK\\n'; printf 'PID1='; cat /proc/1/comm; head -n 3 /proc/meminfo",('24 80\r\n','proc on /proc','sysfs on /sys','devtmpfs on /dev','devpts on /dev/pts','tmpfs on /tmp','NETWORK_CAPABLE\r\n','NO_ETH0_OFFLINE\r\n','NO_BLOCK\r\n','PID1=init\r\n','MemTotal:'))
    test('educational network client help offline',"wget --help; nslookup --help; ifconfig -a; route -n",('Usage: wget','Usage: nslookup','lo','Destination'))
    p.stdin.write(b'sleep 30\n'); p.stdin.flush(); time.sleep(1)
    p.stdin.write(b'\x03'); p.stdin.flush(); r=wait(timeout=15)
    tests.append({'test':'Ctrl-C returns prompt','passed':True,'output':r})
    test('background jobs and kill',"sleep 30 & pid=$!; kill $pid; printf 'SIGNALS_OK\\n'",('SIGNALS_OK\r\n',))
    result={'passed':True,'ram_mb':ram,'applet_count':len(applets),'command_count':len(set(applets)|{'banner','busybox'}),'qemu_command':cmd,'tests':tests}
except Exception as e:
    result={'passed':False,'ram_mb':ram,'qemu_command':cmd,'tests':tests,'error':str(e)}
finally:
    p.terminate()
    try: p.wait(5)
    except subprocess.TimeoutExpired: p.kill(); p.wait()
    (A/f'validation-{ram}MiB.log').write_bytes(transcript)
    (A/f'validation-{ram}MiB.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False,indent=2),flush=True)
raise SystemExit(0 if result['passed'] else 1)
