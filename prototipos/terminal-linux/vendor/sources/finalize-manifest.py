#!/usr/bin/env python3
from pathlib import Path
import hashlib, json
A=Path(__file__).resolve().parent
m=json.loads((A/'manifest.json').read_text())
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
f=A/'linux-6.8.12-i486-bzImage.bin'
applets=(A/'applets.txt').read_text().splitlines()
commands=json.loads((A/'commands.json').read_text())
m.update(bytes=f.stat().st_size,mib=round(f.stat().st_size/1048576,3),sha256=sha(f),applet_count=len(applets),command_count=len(commands),applet_catalog='applets.txt',command_catalog='commands.json',extra_commands=['banner'],banner_implementation='Original MIT-licensed /usr/bin/banner + /etc/banner.awk; not an upstream BusyBox applet',source_date_epoch=1716508800,config_linux_sha256=sha(A/'config-linux.txt'),config_busybox_sha256=sha(A/'config-busybox.txt'))
m['qemu_validated_ram_mb']=[r for r in (64,128) if (A/f'validation-{r}MiB.json').exists() and json.loads((A/f'validation-{r}MiB.json').read_text()).get('passed')]
m.update(network=True,network_optional=True,ipv4=True,ipv6=False,network_driver='NE2K PCI + 8390, built in',network_adapter='v86 fetch educational allowlist gateway, supplied by browser integration',offline_mode='No NIC attached; no eth0; full local command set available',network_static_address='192.168.86.100/24',network_gateway='192.168.86.1',network_dns='192.168.86.1',network_clients=['ifconfig','route','wget','nslookup'],guest_web_protocol='HTTP; educational browser gateway translates to external HTTPS',web_gateway_verified=False)
m['not_included']=['Network servers, NAT or external relay','Block devices, disks and persistence','USB/audio/graphics hardware','Kernel module utilities','Login/password/user-management suite','System V IPC and inotify utilities','Compilers, Python, Bash, GNU coreutils, package installation']
ne2k=A/'validation-ne2k-64MiB.json'
m['qemu_ne2k_driver_verified']=ne2k.exists() and json.loads(ne2k.read_text()).get('passed',False)
(A/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:m[k] for k in ('image','bytes','mib','sha256','applet_count','command_count','qemu_validated_ram_mb')},indent=2))
