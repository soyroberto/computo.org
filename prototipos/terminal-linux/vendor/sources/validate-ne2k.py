#!/usr/bin/env python3
"""NE2K PCI test on an isolated QEMU Ethernet hub: no NAT, no external peers."""
import os, re, selectors, subprocess, time, json
from pathlib import Path
A=Path(__file__).resolve().parent
cmd=['qemu-system-i386','-machine','pc','-cpu','486','-accel','tcg','-m','64','-kernel',str(A/'linux-6.8.12-i486-bzImage.bin'),'-append','console=ttyS0,115200 loglevel=3 panic=-1 rdinit=/init','-nodefaults','-no-reboot','-nic','none','-netdev','hubport,id=isolated,hubid=0','-device','ne2k_pci,netdev=isolated','-display','none','-monitor','none','-serial','stdio']
p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
s=selectors.DefaultSelector(); s.register(p.stdout,selectors.EVENT_READ)
transcript=bytearray(); tests=[]
def wait(pattern=rb'\r?\n# ',timeout=180):
    data=bytearray(); until=time.monotonic()+timeout
    while time.monotonic()<until:
        if s.select(1):
            b=os.read(p.stdout.fileno(),65536)
            if not b: raise RuntimeError('QEMU exited: '+data.decode(errors='replace'))
            transcript.extend(b); data.extend(b)
            if re.search(pattern,data): return data.decode(errors='replace')
    raise TimeoutError(data.decode(errors='replace'))
def send(command):
    p.stdin.write((command+"; printf '\\n__DONE_NE2K__\\n'\n").encode()); p.stdin.flush()
    return wait(rb'\r?\n__DONE_NE2K__\r?\n# ',30)
try:
    r=wait()
    assert 'Red web educativa disponible\r\n' in r,r
    tests.append({'test':'NE2K boot and educational announcement','passed':True,'output':r})
    r=send("test -d /sys/class/net/eth0 && printf 'ETH0_PRESENT\\n'; ifconfig eth0; route -n; cat /etc/resolv.conf; test ! -e /sys/block && printf 'NO_BLOCK\\n'")
    for x in ('ETH0_PRESENT\r\n','192.168.86.100','255.255.255.0','192.168.86.1','nameserver 192.168.86.1\r\n','NO_BLOCK\r\n'):
        assert x in r,(x,r)
    tests.append({'test':'static eth0 address gateway DNS and no disks','passed':True,'output':r})
    r=send("readlink /sys/class/net/eth0/device/driver; test ! -e /proc/net/if_inet6 && printf 'NO_IPV6\\n'; printf 'abc' | sha256sum; banner NET")
    assert 'ne2k-pci' in r and 'NO_IPV6\r\n' in r and 'ba7816bf' in r,r
    tests.append({'test':'actual NE2K PCI driver no IPv6 and local commands','passed':True,'output':r})
    result={'passed':True,'ram_mb':64,'network':'isolated QEMU hub only; no NAT/relay/outbound internet','web_gateway_verified':False,'qemu_command':cmd,'tests':tests}
except Exception as e:
    result={'passed':False,'qemu_command':cmd,'tests':tests,'error':str(e)}
finally:
    p.terminate()
    try: p.wait(5)
    except subprocess.TimeoutExpired: p.kill(); p.wait()
    (A/'validation-ne2k-64MiB.log').write_bytes(transcript)
    (A/'validation-ne2k-64MiB.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False,indent=2),flush=True)
raise SystemExit(0 if result['passed'] else 1)
