// One-off content fix: rebalance option wording so the correct answer is not
// reliably the longest string. Each entry replaces option text verbatim; the
// answer index is untouched, so correctness cannot change.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'content');

const patch = {
  basics: {
    3: { "The home directory of the current user": "The home directory of the user",
         "The root directory": "The root directory of the filesystem",
         "The previous directory": "The previous directory you were in",
         "The current directory": "The current directory you are in" },
    8: { "Searches manual page names and descriptions for password": "Searches manual page names and descriptions",
         "Opens the manual for the password command": "Opens the manual page for the password command",
         "Shows the password of a user": "Shows the stored password of a user account",
         "Lists installed password packages": "Lists installed packages that mention password" }
  },
  filesystem: {
    2: { "Virtual filesystems created by the kernel in memory": "Virtual filesystems built in memory",
         "ext4 filesystems on disk": "Real filesystems stored on the disk",
         "Network shares": "Network filesystems mounted over NFS",
         "Swap partitions": "Swap partitions on the local disk" },
    6: { "Optional third-party software in its own directory": "Third-party software in its own tree",
         "Optional kernel modules": "Optional loadable kernel modules",
         "Optical drive media": "Optical drive and CD-ROM media",
         "User home directories": "User home directories for all accounts" }
  },
  files: {
    3: { "find /var -type f -size +100M": "find /var -size +100M",
         "du -h /var --size 100M": "du -h --threshold=100M /var",
         "ls -lS /var": "ls -lhS /var | head -20",
         "df -h /var": "df -h /var | sort -k2" },
    6: { "Exactly one": "Exactly one, and no more than one",
         "Up to 16": "Up to 16 per inode",
         "Only two": "Only two per file" },
    8: { "Hidden files, long format and human-readable sizes": "Hidden files and human-readable sizes",
         "Only directories": "Only directories, not files",
         "Only the newest files": "Only the newest files in that directory",
         "Files with ACLs only": "Only files that carry an ACL entry" }
  },
  permissions: {
    3: { "List the names and enter it, but not create files": "List names and enter, but not create files",
         "Only list names, cannot enter": "Only list names but cannot enter the directory",
         "Create and delete files inside": "Create and delete files inside the directory",
         "Nothing at all": "Nothing at all, the mode blocks every user" },
    5: { "New files become owned by root": "New files become owned by root instead",
         "The directory becomes read-only": "The directory becomes read-only for the group",
         "The directory cannot be renamed": "The directory cannot be renamed by anyone" }
  },
  users: {
    7: { "useradd rahul": "useradd -m rahul",
         "adduser -r rahul": "adduser --system rahul",
         "usermod -m rahul": "usermod -m -s /bin/bash rahul" },
    8: { "/var/log/wtmp": "/var/log/wtmp and /var/log/btmp entries",
         "/etc/sudoers.d/log": "/etc/sudoers.d/log and journald",
         "/proc/sudo": "/proc/sudo/last_run" }
  },
  storage: {
    6: { "A process still holds the file open": "A process still has the file open",
         "The filesystem is corrupted": "The filesystem journal is corrupted",
         "The inode is locked": "The inode is locked by the kernel",
         "The file is in /tmp": "The file was moved into /tmp" },
    8: { "Configured swap in fstab": "Swap entries configured in /etc/fstab",
         "Swap usage history": "Swap usage history for the last day",
         "Swap partition labels": "Swap partition labels and UUIDs" }
  },
  raid: {
    5: { "Array is rebuilding normally": "Array is rebuilding normally after a swap",
         "Array is read-only": "Array is mounted read-only",
         "Array uses two parity disks": "Array uses two parity disks, like RAID 6" }
  },
  networking: {
    2: { "It accepts connections only from the local machine": "Only the local machine can connect to it",
         "It accepts connections from anywhere": "It accepts connections from any host on the network",
         "It is not running": "It is not running at all",
         "It listens on IPv6 only": "It listens on IPv6 addresses only" },
    5: { "24 usable hosts": "24 usable host addresses",
         "24 gateways allowed": "24 gateways are allowed in the subnet",
         "VLAN 24": "VLAN id 24 on the switch" },
    9: { "No default route or an upstream firewall": "No default route, or a firewall",
         "The NIC is down": "The network card is down",
         "DNS is misconfigured": "DNS is misconfigured on the host",
         "The hosts file is empty": "The hosts file is empty or wrong" }
  },
  processes: {
    4: { "The OOM killer": "The kernel OOM killer",
         "Being killed by SIGKILL": "Being killed by an unblockable SIGKILL",
         "Running as root": "Running with root privileges" },
    7: { "The kernel": "The kernel itself",
         "The login shell": "The first login shell",
         "kthreadd": "kthreadd, the kernel thread daemon" }
  },
  systemd: {
    4: { "Hides the service from listings": "Hides the service from unit listings",
         "Deletes the unit file": "Deletes the unit file from /etc" }
  },
  firewall: {
    1: { "firewall-cmd --open 8080": "firewall-cmd --open-port 8080",
         "iptables -A INPUT -p tcp --dport 8080": "iptables -A INPUT -p tcp --dport 8080 -j ACCEPT",
         "ufw allow 8080": "ufw allow 8080/tcp now" },
    2: { "A front end for netfilter on Ubuntu": "A front end for netfilter on Ubuntu hosts",
         "A kernel module": "A kernel module for packet filtering",
         "A logging daemon": "A logging daemon for dropped packets",
         "A cloud firewall": "A cloud firewall in the provider network" }
  },
  ssh: {
    5: { "Forwards local port 5433 to port 5432 on the remote host": "Forwards local port 5433 to remote port 5432",
         "Forwards remote 5433 to local 5432": "Forwards remote port 5433 back to local 5432",
         "Creates a SOCKS proxy": "Creates a SOCKS proxy on the local port",
         "Copies a file": "Copies a file over the tunnel" },
    8: { "Your key expired": "Your private key expired",
         "The server's host key changed": "The server host key changed since last time",
         "The password is wrong": "The password you typed is wrong",
         "The port is closed": "The SSH port is closed" }
  },
  dns: {
    6: { "So secondary servers know to transfer the zone": "So secondaries know to transfer the zone",
         "To reset the TTL": "To reset the record TTL",
         "To sign the zone": "To sign the zone with DNSSEC",
         "To clear the cache": "To clear the resolver cache" }
  },
  dhcp: {
    0: { "Discover, Offer, Request, Acknowledge": "Discover, Offer, Request, Ack",
         "Offer, Discover, Ack, Request": "Offer, Discover, Request, Ack",
         "Request, Offer, Discover, Ack": "Request, Offer, Ack, Discover",
         "Discover, Request, Offer, Ack": "Discover, Request, Ack, Offer" },
    7: { "Missing gateway or DNS option": "Missing gateway or DNS option in the reply",
         "Wrong lease time": "Wrong lease time on the server",
         "Wrong subnet mask only": "Wrong subnet mask in the offer",
         "Server clock drift": "Server clock drift on the DHCP host" },
    9: { "ss -u": "ss -u -a",
         "dig +trace": "dig +trace example.com",
         "ip route": "ip route show" }
  },
  cron: {
    5: { "cron has a minimal environment and PATH": "cron has a minimal environment and PATH set",
         "cron runs as nobody": "cron runs the job as nobody",
         "cron cannot run bash scripts": "cron cannot run bash scripts directly",
         "cron blocks network access": "cron blocks network access for jobs" }
  },
  scripting: {
    2: { "The exit status of the last command": "The exit status of the last command run",
         "The script name": "The name of the script",
         "The number of arguments": "The number of arguments passed",
         "The current PID": "The PID of the current shell" },
    3: { "Treats unset variables as an error": "Treats unset variables as an error and stops",
         "Prints every command": "Prints every command before running it",
         "Enables debug output": "Enables debug output for the script",
         "Disables pipes": "Disables pipes in the script" },
    8: { "Runs cleanup when the script exits for any reason": "Runs cleanup whenever the script exits",
         "Runs cleanup only on success": "Runs cleanup only when the script succeeds",
         "Traps Ctrl+C only": "Traps Ctrl+C and nothing else",
         "Ignores errors": "Ignores errors during the run" },
    9: { "Word splitting and globbing can break the command": "Word splitting and globbing break the command",
         "It changes the variable": "It changes the value of the variable",
         "It is slower": "It makes the script slower",
         "It hides errors": "It hides errors from the shell" }
  },
  logs: {
    5: { "Space stays used until the process closes the file": "Space stays used until the process closes it",
         "Space is freed immediately": "Space is freed immediately by the kernel",
         "The service crashes": "The service crashes on the next write",
         "The file is recreated automatically": "The file is recreated automatically by logrotate" }
  },
  monitoring: {
    5: { "The device was busy for the entire sample": "The device was busy for the whole sample",
         "The disk is idle": "The disk was idle during the sample",
         "The disk is failing": "The disk is failing and needs replacing",
         "IO is cached": "IO is being served from cache" },
    7: { "Look at available and swap activity": "Look at available memory and swap activity",
         "Look at free only": "Look at the free column only",
         "Look at buff/cache": "Look at the buff/cache column",
         "Look at shared memory": "Look at the shared memory column" }
  },
  security: {
    3: { "find / -xdev -perm -4000 -type f": "find / -xdev -perm -4000 -type f",
         "find / -perm -2000": "find / -perm -2000 -type f",
         "ls -lR / | grep s": "ls -lR / | grep '^-rws'",
         "getfacl -R /": "getfacl -R / | grep user" },
    6: { "Bans IPs after repeated failed logins": "Bans IPs after repeated failed logins in logs",
         "Scans files for malware": "Scans files for malware signatures",
         "Enforces password complexity": "Enforces password complexity rules",
         "Encrypts the disk": "Encrypts the disk at rest" },
    8: { "Any user can modify content a service trusts": "Any user can modify content a service reads",
         "They use more disk": "They use more disk than normal files",
         "They cannot be backed up": "They cannot be backed up by tar",
         "They break SELinux": "They break SELinux labelling" },
    9: { "systemctl list-unit-files --state=enabled": "systemctl list-unit-files --state=enabled",
         "systemctl list-units": "systemctl list-units --all",
         "service --status-all": "service --status-all | grep +",
         "ps aux": "ps aux | grep systemd" }
  },
  backup: {
    4: { "mysqldump --single-transaction": "mysqldump --single-transaction db",
         "cp the data directory": "cp -a the data directory",
         "tar the data directory": "tar the live data directory",
         "rsync while it runs": "rsync the data directory live" },
    7: { "The list of installed packages and /etc": "Installed package list and /etc",
         "Only the application data": "Only the application data files",
         "The kernel image only": "The kernel image and initramfs",
         "The swap file": "The swap file and its UUID" },
    8: { "A backup survives losing the server; a snapshot does not": "A backup outlives the server, a snapshot does not",
         "They are the same": "They are the same thing in practice",
         "A snapshot is off site": "A snapshot is always kept off site",
         "A backup is always faster": "A backup is always faster to take" }
  }
};

let changed = 0, missed = [];
for (const [topic, qs] of Object.entries(patch)) {
  const file = fs.readdirSync(dir).filter(f => f.endsWith('.json')).find(f => {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    return j.id === topic;
  });
  if (!file) { missed.push(topic + ' (topic not found)'); continue; }
  const p = path.join(dir, file);
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  for (const [idx, repl] of Object.entries(qs)) {
    const m = j.mcq[Number(idx)];
    if (!m) { missed.push(topic + '[' + idx + '] no such question'); continue; }
    for (const [from, to] of Object.entries(repl)) {
      const at = m.o.indexOf(from);
      if (at === -1) { missed.push(topic + '[' + idx + '] missing option: ' + from); continue; }
      if (at === m.a) missed.push('WARNING: replaced the correct option in ' + topic + '[' + idx + ']');
      m.o[at] = to;
      changed++;
    }
  }
  fs.writeFileSync(p, JSON.stringify(j, null, 2) + '\n');
}
console.log('option strings rewritten:', changed);
if (missed.length) console.log('problems:\n  ' + missed.join('\n  '));
