#!/usr/bin/env python3
"""Prueba local TCG/486, sólo kernel integrada; sin red ni discos externos."""
import os, re, selectors, subprocess, time, json
from pathlib import Path
A=Path(__file__).resolve().parent
ram=int(os.environ.get('RAM_MB','64'))
cmd=['qemu-system-i386','-machine','pc','-cpu','486','-accel','tcg','-m',str(ram),'-kernel',str(A/'linux-6.8.12-i486-bzImage.bin'),'-append','console=ttyS0,115200 loglevel=3 panic=-1 rdinit=/init','-nodefaults','-no-reboot','-nic','none','-display','none','-monitor','none','-serial','stdio']
p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
s=selectors.DefaultSelector(); s.register(p.stdout,selectors.EVENT_READ)
transcript=bytearray(); tests=[]
def wait(pattern=b'# ',timeout=120):
    data=bytearray(); until=time.monotonic()+timeout
    while time.monotonic()<until:
        if s.select(min(1,max(0,until-time.monotonic()))):
            b=os.read(p.stdout.fileno(),65536)
            if not b: raise RuntimeError(f'QEMU exited {p.poll()}: {data.decode(errors="replace")}')
            transcript.extend(b); data.extend(b)
            if re.search(pattern,data): return data.decode(errors='replace')
        if p.poll() is not None: raise RuntimeError(f'QEMU exited {p.poll()}')
    raise TimeoutError(data.decode(errors='replace'))
def send(command,pattern=b'# ',timeout=30):
    p.stdin.write(command.encode()+b'\n'); p.stdin.flush()
    return wait(pattern,timeout)
try:
    boot=wait(timeout=180)
    tests.append({'test':'boot serial root prompt','passed':True,'seconds':None})
    r=send("printf 'VERSION='; uname -r; printf 'ARCH='; uname -m; printf 'PWD='; pwd")
    assert '6.8.12' in r and '/root' in r,r
    tests.append({'test':'uname and root cwd','passed':True,'output':r})
    r=send("mkdir /tmp/check; printf 'alpha\\nbeta\\n' > /tmp/check/a; cat /tmp/check/a | grep alpha; wc -l < /tmp/check/a; ls /tmp/check; cd /tmp/check; pwd; test -f a && printf 'FILE_OK\\n'; rm a; cd /root; rm -r /tmp/check")
    assert 'FILE_OK\r\n' in r and '/tmp/check\r\n' in r,r
    tests.append({'test':'files and required core commands','passed':True,'output':r})
    r=send("mount; ps; stty size; test ! -e /proc/net && printf 'NO_NETWORK\\n'; test ! -d /sys/class/net && printf 'NO_NETDEV\\n'; test ! -e /sys/block && printf 'NO_BLOCK\\n'; ls /bin /usr/bin")
    assert '80' in r and '24' in r and 'NO_NETWORK\r\n' in r and 'NO_NETDEV\r\n' in r,r
    assert all(x in r for x in ['proc on /proc','sysfs on /sys','devtmpfs on /dev','devpts on /dev/pts','tmpfs on /tmp','NO_BLOCK\r\n']),r
    tests.append({'test':'mounts ps stty and no network','passed':True,'output':r})
    p.stdin.write(b'sleep 30\n'); p.stdin.flush(); time.sleep(1)
    p.stdin.write(b'\x03'); p.stdin.flush(); r=wait(timeout=15)
    tests.append({'test':'Ctrl-C returns prompt','passed':True,'output':r})
    r=send("sleep 30 & pid=$!; kill $pid; printf 'SIGNALS_OK\\n'")
    assert 'SIGNALS_OK\r\n' in r,r
    tests.append({'test':'background jobs and kill','passed':True,'output':r})
    r=send("printf 'PID1='; cat /proc/1/comm; printf 'INITRAMFS_ROOT='; cat /proc/mounts; printf 'DONE\\n'")
    assert 'PID1=init\r\n' in r and 'rootfs / rootfs' in r,r
    tests.append({'test':'PID1 supervisor and integrated root','passed':True,'output':r})
    result={'passed':True,'ram_mb':ram,'qemu_command':cmd,'tests':tests}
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
