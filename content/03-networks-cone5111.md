# CONE5111 Computer Networks 1A

The final is 100 marks in 2 hours, closed book, and recent papers always include a 10-mark subnetting question. The module follows Jill West's CompTIA Network+ Guide to Networks, so each unit maps to its chapters.

## Unit 1: network models, OSI and troubleshooting (week 1)

Unit 1 matches West chapter 1. OSI layer questions and peer-to-peer versus client-server appear on every past paper seen, so learn the layer table until you can write it from memory.

### 1.1 Types of network

| Type | Covers | Example |
| --- | --- | --- |
| **PAN** (personal area network) | a few metres around one person | phone to earbuds over Bluetooth |
| **LAN** (local area network) | one building or floor | the Westville campus labs |
| **WLAN** (wireless LAN) | a LAN using Wi-Fi | campus Wi-Fi |
| **MAN** (metropolitan area network) | a city | a municipality linking its offices across Durban |
| **WAN** (wide area network) | between cities or countries | a bank linking branches in Durban and Johannesburg |
| **SAN** (storage area network) | high-speed storage for servers | a data centre's disk arrays |

### 1.2 Peer-to-peer versus client-server

In a **peer-to-peer (P2P)** network, every computer shares its own resources and controls its own security; no computer is in charge. In a **client-server** network, **clients** request resources from a central **server** running a **network operating system (NOS)** such as Windows Server or Linux, which manages user accounts and access, e.g. through Active Directory.

|  | Peer-to-peer | Client-server |
| --- | --- | --- |
| Control | each user manages their own computer | centralised on the server |
| Cost | cheap: no server or NOS licence | expensive: server hardware, NOS, admin skills |
| Size | about 15 computers or fewer | scales to thousands |
| Security | weak: separate accounts on every machine | strong: one account, central permissions |
| Backups | each machine separately | centrally on the server |
| Single point of failure | no | yes, the server (reduced with redundancy) |
| Example | a home network sharing a printer | a company domain |

Exam answers that score: define both, give two advantages and two disadvantages each, and add an example.

### 1.3 Client-server applications and their protocols

| Service | What it does | Protocol (port) |
| --- | --- | --- |
| Web | serves web pages | HTTP (80), HTTPS (443) |
| Email | sends and receives mail | SMTP (25/587) to send; POP3 (110) or IMAP4 (143) to receive; secure versions 995/993 |
| DNS | turns names into IP addresses | DNS (53) |
| File transfer | uploads and downloads files | FTP (20/21), SFTP over SSH (22) |
| Remote access | controls a computer remotely | SSH (22) secure, Telnet (23) insecure, RDP (3389) for Windows desktops |
| Database | stores and queries data | e.g. SQL Server (1433), MySQL (3306) |

### 1.4 Network hardware

| Device | Job | OSI layer |
| --- | --- | --- |
| NIC (network interface card) | connects a device to the network; has the MAC address | 1–2 |
| Hub (obsolete) | repeats signals out of every port | 1 |
| Switch | forwards frames only to the port of the destination MAC address | 2 |
| Router | forwards packets between networks using IP addresses | 3 |
| Wireless access point (AP) | connects wireless devices to a wired network | 2 |
| Firewall | filters traffic by rules | 3–7 |
| Modem | converts digital signals for a line (DSL, cable) | 1 |

### 1.5 Topologies

A **physical topology** is how devices are cabled; a **logical topology** is how data flows.

- **Star:** every device connects to a central switch. Most common LAN design; one cable failing affects one device, but the switch is a single point of failure.
- **Bus:** all devices on one shared cable. Cheap but a break takes down the network; obsolete.
- **Ring:** each device connects to two neighbours; data travels around. A break can stop the ring unless it is dual.
- **Mesh:** devices connect to many others; full mesh means every device to every other. Highly reliable, expensive; used in WAN cores.
- **Hybrid** (e.g. star-bus): a combination, typical of real networks.

### 1.6 The OSI model

The **OSI (Open Systems Interconnection) model** divides network communication into seven layers, so each layer's job can be designed and troubleshot separately. Mnemonic from layer 7 down: **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing.

| # | Layer | Function | PDU | Protocols / examples | Devices |
| --- | --- | --- | --- | --- | --- |
| 7 | Application | interface between applications and the network | data | HTTP, FTP, SMTP, DNS, SSH | — |
| 6 | Presentation | formats, encrypts and compresses data | data | TLS/SSL encryption, JPEG, ASCII | — |
| 5 | Session | sets up, manages and ends connections between applications | data | session setup, RPC | — |
| 4 | Transport | end-to-end delivery, segmenting, error control, ports | segment (TCP) / datagram (UDP) | TCP, UDP | firewall |
| 3 | Network | logical addressing and routing between networks | packet | IP, ICMP, OSPF | router |
| 2 | Data link | physical (MAC) addressing on the local network; error detection | frame | Ethernet, Wi-Fi (802.11), ARP | switch, AP |
| 1 | Physical | sends raw bits as signals over a medium | bits | cables, radio, voltages | hub, repeater, cabling |

**Encapsulation:** going down the layers on the sender, each layer adds a **header** (layer 2 also adds a **trailer** with an error check, the FCS). The receiver removes them in reverse, called **decapsulation**.

**TCP versus UDP**, which often comes up with layer 4:

| TCP | UDP |
| --- | --- |
| connection-oriented: three-way handshake (SYN, SYN-ACK, ACK) | connectionless: no handshake |
| reliable: acknowledges and resends lost segments, puts them in order | unreliable: no acknowledgements or ordering |
| slower, more overhead | faster, less overhead |
| web, email, file transfer | streaming, VoIP, online games, DNS queries |

### 1.7 The TCP/IP model

The internet actually runs on the four-layer **TCP/IP model**:

| TCP/IP layer | Equivalent OSI layers |
| --- | --- |
| Application | 7 Application, 6 Presentation, 5 Session |
| Transport | 4 Transport |
| Internet | 3 Network |
| Link (network access) | 2 Data link, 1 Physical |

### 1.8 The troubleshooting methodology

CompTIA's seven steps, which West teaches and the module assesses:

1. **Identify the problem:** gather information, question users, identify symptoms, determine what has changed, duplicate the problem, approach multiple problems one at a time.
2. **Establish a theory of probable cause:** question the obvious; work top-down or bottom-up through the OSI layers.
3. **Test the theory to determine the cause:** if it is confirmed, plan the next steps; if not, form a new theory or escalate.
4. **Establish a plan of action** to resolve the problem and identify potential effects.
5. **Implement the solution or escalate** as necessary.
6. **Verify full system functionality** and, if applicable, implement preventive measures.
7. **Document findings, actions, outcomes and lessons learned.**

Worked example: a user can't open websites. Ask what changed (step 1). Theory: the cable is unplugged (step 2, bottom-up from layer 1). Check the link light (step 3): it's off. Plan: reseat the cable (step 4); do it (step 5); confirm websites load and secure the cable route (step 6); log it in the help-desk system (step 7).

### Unit 1 practice questions

1. Explain two differences between peer-to-peer and client-server networks, with an example of each. (6)
2. Name the OSI layer for each: (a) routing between networks (b) MAC addresses (c) encryption (d) port numbers (e) voltages on a cable. (5)
3. Name the protocol and port used for: (a) secure web pages (b) sending email (c) resolving names (d) secure remote command-line access. (8)
4. Describe encapsulation and name the PDU at layers 4, 3 and 2. (5)
5. A student says "the switch forwards based on IP addresses". Correct this. (2)
6. List the seven troubleshooting steps in order. (7)

**Model answers**

1. Control: P2P has no central control, each user manages their own machine; client-server centralises accounts and permissions on a server. Scalability: P2P suits about 15 computers or fewer; client-server scales to thousands. Examples: a home printer-sharing network; a company domain using Windows Server.
2. (a) Network (b) Data link (c) Presentation (d) Transport (e) Physical.
3. (a) HTTPS, 443 (b) SMTP, 25 or 587 (c) DNS, 53 (d) SSH, 22.
4. As data moves down the layers on the sender, each layer adds its own header (and layer 2 a trailer), wrapping the data from the layer above. Layer 4: segment (TCP) or datagram (UDP); layer 3: packet; layer 2: frame.
5. A switch is a layer 2 device and forwards frames using MAC addresses; routers forward packets using IP addresses.
6. Identify the problem; establish a theory of probable cause; test the theory; establish a plan of action; implement the solution or escalate; verify full system functionality and implement preventive measures; document findings, actions and outcomes.

## Unit 2: infrastructure, documentation and change management (week 2)

Unit 2 matches West chapter 2. A 2025 paper asked about change management, so learn its steps in order; the rest of the unit is vocabulary for describing how a building's network is laid out and recorded.

### 2.1 Structured cabling

The **TIA/EIA-568** standard describes how cabling in a building is organised, from where the ISP's line enters to the socket at a desk.

| Component | What it is |
| --- | --- |
| **Demarc** (demarcation point) | where the ISP's responsibility ends and the organisation's begins |
| **Entrance facility** | where the outside line enters the building |
| **MDF** (main distribution frame) | the main equipment room or rack, usually with the core router and switches; also called the data room |
| **IDF** (intermediate distribution frame) | a smaller wiring closet on each floor, connected back to the MDF |
| **Backbone (vertical) cabling** | links the MDF to IDFs and floors, often fibre |
| **Horizontal cabling** | runs from an IDF to the wall sockets; copper limited to 100 m |
| **Work area** | the user's desk: wall jack, patch cable and computer |
| **Patch panel** | a panel of ports where horizontal cables end, so they can be connected to switches with short patch cables |
| **Rack** | a standard 19-inch frame holding equipment, measured in rack units (1U = 1.75 inches) |

The MDF and IDFs also need **power and environment** support: a **UPS** (uninterruptible power supply) to ride through load-shedding and outages, a generator for longer outages, cooling, and temperature and humidity monitoring.

### 2.2 Network documentation

Good documentation means anyone can find, fix or change the network without guessing.

| Document | Shows |
| --- | --- |
| **Physical network diagram** | where devices and cables physically are: rooms, racks, cable runs |
| **Logical network diagram** | how data flows: subnets, VLANs, IP ranges, routing, without physical positions |
| **Rack diagram** | which device sits in which rack unit |
| **Wiring diagram** | which patch-panel port connects to which wall jack and switch port |
| **IP address management (IPAM)** | which addresses are assigned, reserved or free |
| **Asset inventory** | every device, its model, serial number, location, warranty and owner |
| **Baseline** | normal performance figures (bandwidth, CPU, latency) to compare against when something seems slow |
| **Standard operating procedures (SOPs)** | step-by-step instructions for routine tasks |
| **Labelling** | every cable and port labelled at both ends with a consistent scheme |

Diagrams use standard icons (Cisco's are most common), and every device should show its name and IP address.

### 2.3 Change management

**Change management** is the controlled process for making changes to a network so they don't cause unplanned outages. Steps in order:

1. **Request:** submit a change request describing the change, the reason, the affected systems and the risk.
2. **Assess and approve:** a change advisory board (CAB) or manager reviews the risk and approves or rejects it.
3. **Plan and schedule:** choose a **maintenance window** (low-use time), assign people, and prepare a **rollback plan** to undo the change if it fails.
4. **Notify** affected users in advance.
5. **Implement** the change, after taking backups.
6. **Test and verify** that everything works.
7. **Document** what was done, and update the diagrams and inventory.

Three kinds of change: **standard** (routine, pre-approved, e.g. adding a user), **normal** (needs full approval) and **emergency** (urgent fixes approved quickly and documented afterwards).

### 2.4 Monitoring and safety basics

- **SNMP** (Simple Network Management Protocol, ports 161/162) lets a management server collect statistics and alerts from devices.
- **Syslog** (port 514) centralises device logs.
- Handle hardware with **ESD** (electrostatic discharge) precautions: an antistatic wrist strap and mat.
- Keep an MSDS/SDS (safety data sheet) for batteries and chemicals in the equipment room.

### Unit 2 practice questions

1. Distinguish between an MDF and an IDF. (4)
2. Explain the difference between a physical and a logical network diagram, and give one thing each shows. (4)
3. Describe the change management process in order. (7)
4. Why does a network need a baseline? (2)
5. A school's horizontal cable run is 120 m and connections keep dropping. Explain the likely cause and fix. (3)
6. List four items you'd record in an asset inventory. (4)

**Model answers**

1. The MDF is the main equipment room where the building's core devices and the connection from the ISP terminate. IDFs are smaller wiring closets, usually one per floor, that serve nearby work areas and connect back to the MDF over backbone cabling.
2. A physical diagram shows where equipment and cables actually are, e.g. which rack holds the core switch. A logical diagram shows how data flows, e.g. which subnet and VLAN each department is on.
3. Submit a change request; assess the risk and get approval from the CAB; plan, schedule a maintenance window and prepare a rollback plan; notify users; back up and implement; test and verify; document and update records.
4. It records normal performance, so you can tell whether current performance is abnormal and measure the effect of changes.
5. Copper Ethernet horizontal cabling is limited to 100 m; beyond that the signal attenuates. Add an IDF or switch closer to the users, or use fibre, so no copper run exceeds 100 m.
6. Device name and type; make and model; serial number; location; IP/MAC address; purchase date and warranty; responsible person (any four).

## Unit 3: addressing, ports, DNS and encryption (week 3)

Unit 3 matches West chapters 3 and 4. Past papers asked about IPv6 address types, DNS server types and symmetric versus asymmetric encryption, so each has its own table below.

### 3.1 MAC addresses

A **MAC address** is a 48-bit physical address burned into a NIC, written as 12 hex digits: `00-1A-2B-3C-4D-5E` or `00:1a:2b:3c:4d:5e`.

- The first 24 bits are the **OUI** (organizationally unique identifier), assigned to the manufacturer; the last 24 bits identify the device.
- MAC addresses work at **layer 2** and only within the local network. Switches use them to forward frames.
- **ARP** (address resolution protocol) finds the MAC address that matches a known IP address on the local network.

### 3.2 IPv4 addresses

An IPv4 address is 32 bits in four octets, e.g. 192.168.1.10 (see Maths LU4 for binary). It has a **network** part and a **host** part, separated by the subnet mask.

| Class (legacy) | First octet | Default mask | Private range |
| --- | --- | --- | --- |
| A | 1–126 | 255.0.0.0 (/8) | 10.0.0.0 – 10.255.255.255 |
| B | 128–191 | 255.255.0.0 (/16) | 172.16.0.0 – 172.31.255.255 |
| C | 192–223 | 255.255.255.0 (/24) | 192.168.0.0 – 192.168.255.255 |
| D | 224–239 | — | multicast |
| E | 240–255 | — | experimental |

Modern networks ignore classes and use **CIDR** notation (/24, /26), but the private ranges still matter.

Special addresses:

- **Private addresses** (above) are used inside organisations and aren't routed on the internet. **NAT** (network address translation) on the router swaps them for a public address.
- **Loopback** 127.0.0.1 tests the computer's own TCP/IP stack.
- **APIPA** 169.254.x.x is self-assigned when a computer can't reach a DHCP server, a clear sign of a DHCP problem.

**Static** addresses are set by hand (servers, printers, routers). **Dynamic** addresses come from a **DHCP** server (ports 67/68) through the DORA exchange: **D**iscover, **O**ffer, **R**equest, **A**cknowledge. DHCP also supplies the subnet mask, default gateway and DNS server.

### 3.3 IPv6 addresses

IPv6 uses **128-bit** addresses, written as eight groups of four hex digits, because IPv4's roughly 4.3 billion addresses ran out.

`2001:0db8:0000:0000:0000:ff00:0042:8329` can be shortened in two ways:

1. Drop leading zeros in each group: `2001:db8:0:0:0:ff00:42:8329`
2. Replace **one** run of all-zero groups with `::`: `2001:db8::ff00:42:8329`

`::` may appear only once, or the address becomes ambiguous.

| IPv6 address type | Prefix | Purpose |
| --- | --- | --- |
| **Global unicast** | 2000::/3 (starts with 2 or 3) | public, routable on the internet, like a public IPv4 address |
| **Link-local** | fe80::/10 | automatic, used only on the local link (like APIPA); every IPv6 interface has one |
| **Unique local** | fc00::/7 (usually fd) | private within an organisation, like IPv4 private ranges |
| **Multicast** | ff00::/8 | one-to-many delivery; replaces broadcast |
| **Anycast** | from the unicast range | one address on several devices; traffic goes to the **nearest** one (used for DNS root servers) |
| **Loopback** | ::1 | the device itself |

IPv6 has no broadcast. Networks move to it with **dual stack** (running IPv4 and IPv6 side by side) or **tunnelling** (carrying IPv6 inside IPv4).

### 3.4 Ports and sockets

A **port** number (0–65 535) identifies which application on a host should receive the data. An IP address plus a port is a **socket**, e.g. 196.25.1.10:443.

- **Well-known ports** 0–1023: standard services
- **Registered ports** 1024–49 151: specific applications
- **Dynamic (ephemeral) ports** 49 152–65 535: assigned temporarily to clients

| Port | Protocol | Port | Protocol |
| --- | --- | --- | --- |
| 20/21 | FTP | 110 | POP3 |
| 22 | SSH / SFTP | 123 | NTP (time) |
| 23 | Telnet | 143 | IMAP |
| 25 | SMTP | 161/162 | SNMP |
| 53 | DNS | 389 | LDAP |
| 67/68 | DHCP | 443 | HTTPS |
| 69 | TFTP | 445 | SMB (file sharing) |
| 80 | HTTP | 3389 | RDP |

### 3.5 DNS

**DNS** (domain name system) translates names such as www.emeris.ac.za into IP addresses. It's a hierarchy: **root** servers → **top-level domain** servers (.za, .com) → **authoritative** servers for each domain.

| Record | Maps |
| --- | --- |
| **A** | name → IPv4 address |
| **AAAA** | name → IPv6 address |
| **CNAME** | alias → canonical (real) name |
| **MX** | domain → its mail server |
| **PTR** | IP address → name (reverse lookup) |
| **NS** | domain → its authoritative name servers |
| **SOA** | start of authority: the zone's main settings |
| **TXT** | free text, e.g. email verification records |

| DNS server type | Role |
| --- | --- |
| **Primary (authoritative)** | holds the master, editable copy of a zone's records |
| **Secondary** | holds a read-only copy transferred from the primary (a **zone transfer**), for redundancy and load sharing |
| **Caching (resolver)** | answers clients by querying other servers and caching results for the record's TTL |
| **Forwarding** | passes queries it can't answer to another DNS server (e.g. the ISP's) instead of querying the root itself |

A **forward lookup** finds the IP for a name (A/AAAA records); a **reverse lookup** finds the name for an IP (PTR records).

### 3.6 Symmetric and asymmetric encryption

|  | Symmetric | Asymmetric |
| --- | --- | --- |
| Keys | one shared secret key encrypts and decrypts | a key pair: the **public key** encrypts, the matching **private key** decrypts |
| Speed | fast; suits bulk data | slow; suits small data such as keys |
| Problem | the key must be shared securely in advance | solves key exchange, but needs certificates to trust public keys |
| Examples | AES, 3DES | RSA, ECC, Diffie-Hellman |

In practice **TLS** (behind HTTPS) uses both: asymmetric encryption to agree a session key, then symmetric encryption for the data. Signing with a private key and verifying with the public key gives a **digital signature** (proof of who sent it and that it wasn't changed).

Secure protocols to know: **TLS** (HTTPS), **SSH** (secure remote access), **IPsec** (encrypts IP packets, used in VPNs), **SFTP**.

### Unit 3 practice questions

1. Which of these are private addresses: 10.4.2.1, 172.20.5.5, 172.40.1.1, 192.168.100.3, 8.8.8.8? (5)
2. A PC shows the address 169.254.12.7. What does this mean and what would you check? (3)
3. Compress `fe80:0000:0000:0000:0204:61ff:fe9d:f156`. (2)
4. Explain global unicast, link-local and anycast IPv6 addresses. (6)
5. Distinguish a primary from a secondary DNS server. (4)
6. Name the DNS record type for: (a) a mail server (b) an IPv6 address (c) a reverse lookup (d) an alias. (4)
7. Compare symmetric and asymmetric encryption. (6)
8. Describe DHCP's DORA process. (4)

**Model answers**

1. Private: 10.4.2.1, 172.20.5.5 and 192.168.100.3. Not private: 172.40.1.1 (outside 172.16–172.31) and 8.8.8.8.
2. It's an APIPA address: the PC couldn't reach a DHCP server and assigned itself one. Check the cable or Wi-Fi connection, whether the DHCP server or router is running, then run `ipconfig /release` and `ipconfig /renew`.
3. `fe80::204:61ff:fe9d:f156`
4. Global unicast addresses are public and routable on the internet (start with 2 or 3). Link-local addresses (fe80::/10) are configured automatically and work only on the local network segment, never routed. An anycast address is assigned to several devices, and traffic goes to the nearest one, e.g. DNS root servers.
5. A primary server holds the master, editable copy of a zone. A secondary server holds a read-only copy received from the primary by zone transfer; it provides redundancy if the primary fails and shares the query load.
6. (a) MX (b) AAAA (c) PTR (d) CNAME
7. Symmetric uses one shared key for both encryption and decryption; it is fast but the key must be shared securely (e.g. AES). Asymmetric uses a public/private key pair; anything encrypted with the public key can only be decrypted with the private key, solving key exchange, but it is slower (e.g. RSA). TLS combines them.
8. The client broadcasts a Discover; a DHCP server replies with an Offer of an address; the client sends a Request for that address; the server sends an Acknowledgement confirming the lease and settings.

## Subnetting masterclass (week 4)

Every recent CONE5111 paper seen had a 10-mark subnetting question, and Assignment 2 asked for a /24 split into three department subnets. With the method below and the cheat table memorised, each question takes under five minutes.

### S.1 The four formulas

| You need | Formula |
| --- | --- |
| Number of subnets from b borrowed bits | 2ᵇ |
| Usable hosts from h host bits | 2ʰ − 2 (minus the network and broadcast addresses) |
| Block size (the "magic number") | 256 − the mask's value in the interesting octet |
| Prefix length | ones in the mask: /24 + borrowed bits |

The **interesting octet** is the one where the mask is neither 255 nor 0.

### S.2 The cheat table (learn it)

| Prefix | Mask | Block size | Subnets of a /24 | Usable hosts each |
| --- | --- | --- | --- | --- |
| /24 | 255.255.255.0 | 256 | 1 | 254 |
| /25 | 255.255.255.128 | 128 | 2 | 126 |
| /26 | 255.255.255.192 | 64 | 4 | 62 |
| /27 | 255.255.255.224 | 32 | 8 | 30 |
| /28 | 255.255.255.240 | 16 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 32 | 6 |
| /30 | 255.255.255.252 | 4 | 64 | 2 |

The mask values come from adding the bit values left to right: 128, 128+64 = 192, +32 = 224, +16 = 240, +8 = 248, +4 = 252, +2 = 254, +1 = 255. The same pattern applies in the third octet for /17 to /23 (e.g. /20 = 255.255.240.0).

### S.3 Method A: split a network into N subnets

1. Find the smallest b with 2ᵇ ≥ N. Those are the bits to borrow.
2. New prefix = old prefix + b. Write the mask.
3. Host bits h = 32 − new prefix. Hosts per subnet = 2ʰ − 2.
4. Block size = 256 − mask value. Subnets start at 0 and go up by the block size.
5. For each subnet: network = start; broadcast = next start − 1; first host = network + 1; last host = broadcast − 1.

**Worked example (the 2025 exam's structure):** 192.168.1.0/24 needs 14 subnets. Give the bits to borrow, hosts per subnet and the broadcast address of the 5th subnet.

1. 2³ = 8 is too few; 2⁴ = 16 ≥ 14, so **borrow 4 bits**.
2. New prefix /28, mask **255.255.255.240**.
3. Host bits = 4, so **2⁴ − 2 = 14 hosts** per subnet.
4. Block size 256 − 240 = 16. Subnets: .0, .16, .32, .48, **.64**, …
5. The 5th subnet is 192.168.1.64; the next starts at .80, so its **broadcast is 192.168.1.79**. Hosts .65–.78.

### S.4 Method B: find the subnet an address belongs to

1. From the prefix, get the block size.
2. Find the multiple of the block size at or just below the address's interesting octet: that's the network address.
3. Broadcast = network + block size − 1.

**Worked example:** 10.1.1.200/27. Block size 32. Multiples of 32: 0, 32, …, 160, **192**, 224. 200 falls in 192–223.

- Network **10.1.1.192**, broadcast **10.1.1.223**, hosts **.193–.222** (30 hosts)

### S.5 Method C: size subnets by hosts needed

Find the smallest h with 2ʰ − 2 ≥ hosts needed; the prefix is 32 − h.

**Worked example:** subnets of at least 50 hosts from 192.168.5.0/24. 2⁵ − 2 = 30 is too few; 2⁶ − 2 = 62 works. So h = 6, prefix **/26**, mask 255.255.255.192, giving 4 subnets of 62 hosts.

### S.6 Different-sized subnets (VLSM)

When departments need different sizes, allocate the **largest first** so the blocks line up.

**Worked example (like Assignment 2):** a clinic has 192.168.20.0/24 for Medical (100 hosts), Admin (50 hosts) and Guest Wi-Fi (25 hosts).

| Subnet | Hosts needed | Prefix (hosts) | Network | Usable range | Broadcast |
| --- | --- | --- | --- | --- | --- |
| Medical | 100 | /25 (126) | 192.168.20.0 | .1 – .126 | .127 |
| Admin | 50 | /26 (62) | 192.168.20.128 | .129 – .190 | .191 |
| Guest | 25 | /27 (30) | 192.168.20.192 | .193 – .222 | .223 |
| Spare | — | /27 | 192.168.20.224 | .225 – .254 | .255 |

If the question asks for three **equal** subnets instead, borrow 2 bits (2² = 4 ≥ 3): four /26 subnets of 62 hosts at .0, .64, .128 and .192, with one spare.

In a design answer, also give each subnet's **default gateway**, conventionally its first usable address (e.g. 192.168.20.1 for Medical).

### S.7 Beyond a /24

The same method works in other octets.

**Worked example:** 172.16.0.0/16 into 14 subnets. Borrow 4 bits → /20, mask 255.255.**240**.0. The interesting octet is the third; block size 16. Subnets 172.16.0.0, 172.16.16.0, 172.16.32.0, … Host bits = 12, so 2¹² − 2 = **4 094 hosts** each. The first subnet's range is 172.16.0.1 – 172.16.15.254, broadcast 172.16.15.255.

### S.8 Drills

Do all ten in under 40 minutes, on paper.

1. Split 192.168.10.0/24 into 6 subnets. Give the mask, hosts per subnet and every network address.
2. Give the network, broadcast and host range for 192.168.1.100/26.
3. Give the network, broadcast and host range for 172.16.50.33/28.
4. How many usable hosts does a /29 have? What is its mask?
5. Write the mask for /22 and its hosts per subnet.
6. Each subnet needs 500 hosts. What prefix and mask?
7. Is 192.168.1.63/26 a valid host address? Explain.
8. Are 192.168.1.70/27 and 192.168.1.100/27 on the same subnet?
9. 10.0.0.0/8 must be split into 1 000 subnets. What prefix and mask?
10. 192.168.50.0/24 is split into 8 equal subnets. Give the third subnet's network and broadcast addresses.

**Answers**

1. Borrow 3 bits (2³ = 8): /27, 255.255.255.224, 30 hosts. Networks .0, .32, .64, .96, .128, .160, .192, .224
2. Block 64; 100 is in 64–127. Network .64, broadcast .127, hosts .65–.126
3. Block 16; 33 is in 32–47. Network .32, broadcast .47, hosts .33–.46
4. 2³ − 2 = 6 hosts; 255.255.255.248
5. 255.255.252.0; host bits 10, so 1 022 hosts
6. 2⁹ − 2 = 510 ≥ 500: h = 9, /23, 255.255.254.0
7. No: in a /26 the first subnet is .0–.63, so .63 is that subnet's broadcast address
8. No: .70 is in .64–.95 and .100 is in .96–.127
9. 2¹⁰ = 1 024 ≥ 1 000: borrow 10 bits, /18, 255.255.192.0
10. /27, block 32: subnets .0, .32, .64. Third: network 192.168.50.64, broadcast 192.168.50.95

For more drills, use any free subnetting practice site and do ten a day in the weeks after this unit.

## Command-line tools (week 4)

Past papers asked students to "explain with an example" ipconfig, ping, nmap, tracert, nslookup, netstat, arp, tcpdump and dig, and Assignment 2 asked for two tools to diagnose a "no internet" fault. A full answer gives the tool's purpose, an example command and what its output tells you. Run each Windows command yourself in Command Prompt.

### C.1 The tools

| Tool | Purpose | Example | What the output tells you |
| --- | --- | --- | --- |
| `ipconfig` (Windows) / `ip addr` or `ifconfig` (Linux, macOS) | shows the computer's IP settings | `ipconfig /all` | IPv4 and IPv6 address, subnet mask, default gateway, DNS servers, MAC (physical) address, whether DHCP is on |
| `ipconfig /release` and `/renew` | gives up and requests a DHCP lease | `ipconfig /renew` | whether a new address was obtained from DHCP |
| `ipconfig /flushdns` | clears the local DNS cache | `ipconfig /flushdns` | fixes stale name lookups after a DNS change |
| `ping` | tests whether a host is reachable, using ICMP echo | `ping 8.8.8.8` | replies with round-trip time (ms) and TTL, or "Request timed out" / "Destination host unreachable"; a summary of packet loss |
| `tracert` (Windows) / `traceroute` (Linux) | lists every router (hop) on the path to a host | `tracert www.google.com` | each hop's address and delay; where the path stops is where the problem is |
| `pathping` (Windows) | combines ping and tracert with loss statistics per hop | `pathping 8.8.8.8` | which hop is losing packets |
| `nslookup` | queries DNS | `nslookup www.emeris.ac.za` | the DNS server used and the IP address(es) for the name; can query record types (`nslookup -type=mx gmail.com`) |
| `dig` (Linux, macOS) | detailed DNS queries | `dig www.emeris.ac.za A` | the answer section with record, TTL and the server that answered |
| `netstat` | shows network connections and listening ports | `netstat -an` | local and remote addresses with ports and states (LISTENING, ESTABLISHED, TIME\_WAIT) |
| `netstat -r` / `route print` | shows the routing table | `route print` | routes, including the default route 0.0.0.0 and its gateway |
| `arp` | shows the ARP cache: IP-to-MAC mappings | `arp -a` | local IP addresses and their MAC addresses; reveals duplicate IPs or spoofing |
| `hostname` | shows the computer's name | `hostname` | the device name |
| `nmap` | scans hosts and ports (needs installing) | `nmap -sV 192.168.1.0/24` | live hosts, open ports and the services and versions behind them; used for inventory and security audits |
| `tcpdump` (Linux) | captures packets in a terminal | `tcpdump -i eth0 port 80` | each captured packet's time, source, destination and protocol |
| Wireshark | captures and decodes packets with a graphical interface | filter `dns` | full protocol detail for each packet, layer by layer |

Use `nmap` only on networks you own or have written permission to scan.

### C.2 Reading ping

```text
C:\> ping 8.8.8.8

Pinging 8.8.8.8 with 32 bytes of data:
Reply from 8.8.8.8: bytes=32 time=18ms TTL=117
Reply from 8.8.8.8: bytes=32 time=17ms TTL=117
Reply from 8.8.8.8: bytes=32 time=19ms TTL=117
Reply from 8.8.8.8: bytes=32 time=18ms TTL=117

Ping statistics for 8.8.8.8:
    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),
```

- **time** is the round-trip delay; under about 50 ms is good for South African sites.
- **TTL** (time to live) counts down at each router, stopping packets looping forever.
- **Request timed out** means no reply came back (the host is down, or a firewall blocks ICMP).
- **Destination host unreachable** means a router or your PC couldn't find a route.

### C.3 The "no internet" diagnosis, step by step

This bottom-up sequence is a full answer to "which tools would you use to diagnose a PC with no internet access?"

1. `ipconfig /all`: does the PC have a valid address? A 169.254.x.x address means DHCP failed (check the cable or Wi-Fi and the DHCP server). Note the default gateway and DNS server.
2. `ping 127.0.0.1`: tests the PC's own TCP/IP stack.
3. `ping <default gateway>`: tests the local network to the router. Failure points to the cable, switch, VLAN or Wi-Fi.
4. `ping 8.8.8.8`: tests the route to the internet. Failure with step 3 working points to the router or ISP.
5. `nslookup www.google.com`: if pinging 8.8.8.8 works but names don't resolve, the problem is DNS. Check the DNS server setting or run `ipconfig /flushdns`.
6. `tracert 8.8.8.8`: shows where along the path traffic stops.

### Practice questions

1. Explain ipconfig and give an example of its use. (3)
2. A user can ping 8.8.8.8 but can't open www.google.com. Which tool confirms the cause, and what is the likely cause? (3)
3. What does nmap do, and why would a network administrator use it? (3)
4. Distinguish ping from tracert. (4)
5. Explain netstat with an example of its output. (3)
6. What does `arp -a` show and when is it useful? (3)

**Model answers**

1. ipconfig displays a Windows computer's IP configuration: IP address, subnet mask, default gateway and, with `/all`, DNS servers, MAC address and DHCP status. Example: `ipconfig /all` to check whether a PC received an address from DHCP or self-assigned 169.254.x.x.
2. `nslookup www.google.com`. Reachability by IP but not by name points to a DNS problem: a wrong or unreachable DNS server setting, or a stale cache.
3. nmap scans a network to find live hosts and the open ports and services on each. Administrators use it to build an inventory, check that only approved services are running, and find vulnerabilities before attackers do.
4. ping tests whether one host is reachable and measures round-trip time, using ICMP echo requests. tracert lists every router hop on the path and the delay to each, so it shows where along the path a problem lies.
5. netstat shows active connections and listening ports. `netstat -an` lists lines such as `TCP 192.168.1.10:52344 142.250.74.36:443 ESTABLISHED`, showing a connection from local port 52344 to a remote web server on port 443.
6. It shows the ARP cache: which MAC address the PC has learned for each local IP. It's useful to spot duplicate IP addresses or ARP spoofing, and to confirm the gateway's MAC.

## Cabling and wireless (week 5)

This section matches West chapters 5 and 6. Past papers asked about signal propagation (attenuation, fading, scattering) and active versus passive scanning, and Assignment 2 required a wireless design with WPA2/WPA3.

### W.1 Twisted-pair cable

**Twisted pair** has four pairs of copper wires twisted together; the twists cancel interference. **UTP** (unshielded) is standard in offices; **STP** (shielded) adds foil for electrically noisy places such as factories. It ends in an **RJ-45** connector, and every copper Ethernet run is limited to **100 m**.

| Category | Max speed | Frequency | Notes |
| --- | --- | --- | --- |
| Cat 5e | 1 Gbps | 100 MHz | still common |
| Cat 6 | 1 Gbps (10 Gbps up to 55 m) | 250 MHz | typical new install |
| Cat 6a | 10 Gbps at 100 m | 500 MHz | data centres and new offices |
| Cat 7 | 10 Gbps | 600 MHz | shielded; not a TIA standard |
| Cat 8 | 25–40 Gbps up to 30 m | 2 000 MHz | between racks in data centres |

- **T568A and T568B** are the two wiring orders for the pins; T568B is more common. Same standard at both ends = **straight-through** cable (PC to switch). One end A and the other B = **crossover** (old way to link two switches). Modern ports use **Auto-MDIX** to adjust automatically.
- **PoE** (Power over Ethernet) sends power down the same cable to APs, IP phones and cameras.
- Tools: a **crimper** fits connectors; a **punch-down tool** terminates wires in a patch panel; a **cable tester** checks the wiring; a **tone generator and probe** traces a cable through walls.

### W.2 Coaxial and fibre

**Coaxial cable** (RG-6) has a central copper core and a shield; it's used for satellite and cable TV and cable broadband.

**Fibre-optic cable** carries light through glass. Compared with copper it offers far higher bandwidth and distance, immunity to EMI, and better security (hard to tap), but it costs more and is fragile.

|  | Single-mode fibre (SMF) | Multimode fibre (MMF) |
| --- | --- | --- |
| Core | very thin (about 9 µm) | thicker (50 or 62.5 µm) |
| Light source | laser | LED or VCSEL laser |
| Distance | tens of kilometres | up to a few hundred metres |
| Cost | higher | lower |
| Use | WAN links, ISP fibre to the home | backbone inside buildings |

Fibre connectors: **LC** (small, the most common), **SC** (square, push-pull), **ST** (round, twist-lock). An **OTDR** (optical time-domain reflectometer) finds breaks in fibre.

### W.3 Transmission terms

| Term | Meaning |
| --- | --- |
| **Bandwidth** | the maximum amount of data a link can carry per second |
| **Throughput** | what it actually carries, always lower |
| **Latency** | the delay for data to travel from source to destination |
| **Jitter** | variation in latency, which harms voice and video calls |
| **Attenuation** | the signal weakening over distance |
| **EMI** (electromagnetic interference) | noise from motors, fluorescent lights and power cables |
| **Crosstalk** | a signal leaking into a neighbouring wire pair |
| **Full duplex / half duplex** | both directions at once / one direction at a time |

### W.4 Wi-Fi standards

| IEEE standard | Wi-Fi name | Band(s) | Max theoretical speed |
| --- | --- | --- | --- |
| 802.11b | — | 2.4 GHz | 11 Mbps |
| 802.11a | — | 5 GHz | 54 Mbps |
| 802.11g | — | 2.4 GHz | 54 Mbps |
| 802.11n | Wi-Fi 4 | 2.4 and 5 GHz | 600 Mbps |
| 802.11ac | Wi-Fi 5 | 5 GHz | about 3.5 Gbps (wave 2: about 6.9 Gbps) |
| 802.11ax | Wi-Fi 6 / 6E | 2.4, 5 (and 6 GHz for 6E) | about 9.6 Gbps |

- **2.4 GHz** reaches further and passes walls better but is slower and crowded. Only channels **1, 6 and 11** don't overlap.
- **5 GHz** (and 6 GHz) is faster with more channels, but has shorter range.
- **MIMO** uses several antennas at once; **MU-MIMO** serves several clients at once.

### W.5 How wireless networks are organised

- **SSID:** the network's name.
- **Infrastructure mode:** clients connect through an AP. A **BSS** is one AP and its clients; an **ESS** is several APs sharing one SSID so users roam between them.
- **Ad hoc mode:** devices connect directly with no AP.
- **Association:** a client finds an AP (by scanning), authenticates, then associates to join.

**Passive versus active scanning** (asked in a past paper):

- **Passive scanning:** the client listens on each channel for **beacon frames** that APs broadcast regularly, announcing their SSID and capabilities.
- **Active scanning:** the client sends **probe requests** on each channel, and APs reply with **probe responses**. It's faster, and finds networks that hide their SSID.

### W.6 Signal propagation

Radio signals change as they travel. Each effect can weaken a Wi-Fi connection.

| Effect | What happens | Example |
| --- | --- | --- |
| **Attenuation** | the signal weakens with distance and through materials | weak signal at the far end of a building |
| **Absorption** | materials soak up the signal | water, concrete, people's bodies |
| **Reflection** | the signal bounces off a smooth surface | metal cabinets, glass, mirrors |
| **Scattering** | the signal is diffused in many directions by an uneven surface or small objects | rain, foliage, rough walls |
| **Diffraction** | the signal bends around an obstacle's edge, losing strength | around a corner of a building |
| **Refraction** | the signal changes direction passing through a different medium | glass, or air layers of different density |
| **Multipath** | reflected copies arrive at different times, interfering with each other | an open-plan office with metal furniture |
| **Fading** | the signal's strength varies as these effects combine and change | a connection that drops in and out as people move |
| **Interference** | other signals on the same frequency drown it out | microwave ovens and Bluetooth on 2.4 GHz |

A **site survey** measures signal strength around a building to place APs; the result is a **heat map**.

### W.7 Wireless security

| Protocol | Status | Encryption |
| --- | --- | --- |
| WEP | broken; never use | RC4 |
| WPA | obsolete | TKIP |
| **WPA2** | widely used minimum | **AES (CCMP)** |
| **WPA3** | current best | AES with **SAE** key exchange, which resists password-guessing attacks |

- **Personal (PSK)** mode: everyone shares one passphrase; suits homes and small offices.
- **Enterprise** mode: each user logs in with their own credentials through **802.1X** and a **RADIUS** server; suits companies and campuses.
- Threats: a **rogue AP** (unauthorised AP plugged into the network); an **evil twin** (a fake AP copying a real SSID to steal logins); **war driving** (searching for open networks).
- Good practice: WPA3 (or WPA2-AES), a separate **guest network** or VLAN isolated from internal systems, strong passphrases, updated AP firmware.

Other wireless technologies: **Bluetooth** (short-range PAN), **NFC** (a few centimetres; tap-to-pay), **RFID** (tags for stock and access cards), **Zigbee/Z-Wave** (smart-home sensors), **cellular 4G/LTE and 5G** (e.g. the LTE backup in Assignment 2).

### Practice questions

1. Compare single-mode and multimode fibre. (4)
2. Explain attenuation, fading and scattering. (6)
3. Distinguish active from passive scanning. (4)
4. A clinic needs Wi-Fi for staff and visitors. Recommend a security setup. (5)
5. Why do 2.4 GHz networks use only channels 1, 6 and 11? (2)
6. A 130 m Cat 6 run keeps dropping. Explain and fix. (3)

**Model answers**

1. Single-mode has a very thin core and uses a laser, so light travels in one path; it reaches tens of kilometres and costs more, used for WAN links. Multimode has a thicker core and uses LEDs or VCSELs; light takes several paths, limiting it to a few hundred metres, and it is cheaper, used inside buildings.
2. Attenuation is the loss of signal strength over distance or through materials. Fading is variation in signal strength over time as reflections, absorption and interference combine. Scattering is the signal being diffused in many directions by uneven surfaces or small objects such as rain or leaves, weakening it.
3. In passive scanning, the client listens for beacon frames that APs broadcast. In active scanning, the client sends probe requests and APs answer with probe responses, which is faster and finds hidden SSIDs.
4. WPA3-Enterprise (or WPA2-Enterprise with AES) using 802.1X and RADIUS so each staff member logs in individually; a separate guest SSID on its own VLAN with WPA3-Personal or a captive portal, isolated from medical systems; strong passphrases and up-to-date firmware.
5. 2.4 GHz channels are 5 MHz apart but each uses about 20 MHz, so neighbouring channels overlap and interfere; 1, 6 and 11 are far enough apart not to overlap.
6. Copper Ethernet is limited to 100 m; beyond that attenuation corrupts the signal. Put a switch within 100 m of the users or use fibre for the long section.

## Units 4 and 5: architecture, VLANs, WANs and routing (week 6)

These units match West chapters 7 to 9. Past papers asked for the distribution layer with a diagram, the advantages of virtualisation, core, edge and exterior routers, OSPF characteristics, and leased lines versus MPLS.

### 4.1 The three-tier hierarchical model

Large LANs are designed in three layers, each with one job, so the network scales and faults stay contained.

```text
                  [ Core switch A ]=====[ Core switch B ]          CORE
                     /         \          /         \
          [ Distribution 1 ]        [ Distribution 2 ]            DISTRIBUTION
            /     |     \              /     |     \
      [Access] [Access] [Access]  [Access] [Access] [Access]      ACCESS
        | |      | |      | |       | |      | |      | |
       PCs, phones, printers, access points                     END DEVICES
```

Draw it like this in an exam: boxes for switches, double lines for redundant links, and a label for each layer.

| Layer | Job | Typical features |
| --- | --- | --- |
| **Core** | the high-speed backbone joining distribution blocks and the internet edge | fastest switches, full redundancy, no packet filtering that would slow it down |
| **Distribution** | aggregates access switches and applies policy | **inter-VLAN routing**, access control lists (ACLs), QoS, redundancy towards the core |
| **Access** | where end devices connect | many ports, PoE for phones and APs, port security, VLAN assignment |

Small networks often use a **collapsed core**, merging core and distribution into one layer. Data centres use **spine-and-leaf**: every leaf (access) switch connects to every spine switch, so any two servers are two hops apart.

**Redundant links** create loops, and a looping frame can flood a network in seconds. **STP** (Spanning Tree Protocol, IEEE 802.1D) blocks redundant paths until one is needed.

### 4.2 Virtualisation

**Virtualisation** runs several virtual machines (VMs) on one physical computer. Each VM has its own operating system, virtual CPU, memory, disk and virtual NIC, managed by a **hypervisor**.

| Hypervisor type | Runs on | Examples | Use |
| --- | --- | --- | --- |
| **Type 1 (bare-metal)** | directly on the hardware | VMware ESXi, Microsoft Hyper-V, Proxmox | servers and data centres |
| **Type 2 (hosted)** | inside a normal operating system | VirtualBox, VMware Workstation | testing and learning on a laptop |

VMs connect through a **virtual switch** inside the host, which links to the physical NIC.

**Advantages:** fewer physical servers (lower cost, power, cooling and space); better use of hardware; isolation (one VM crashing doesn't affect the others); fast setup by cloning a template; **snapshots** to roll back a failed change; easier backup and disaster recovery, since a VM can move to another host; and safe testing environments.

**Disadvantages:** the host becomes a single point of failure for all its VMs; some performance overhead; licensing and skills costs; and a hypervisor vulnerability could expose every VM.

**Cloud computing** delivers virtualised resources over the internet:

| Service model | You get | Example |
| --- | --- | --- |
| **IaaS** | virtual servers, storage and networks; you manage the OS up | AWS EC2, Azure VMs |
| **PaaS** | a platform to deploy code on; the provider manages the OS | Azure App Service, Heroku |
| **SaaS** | a finished application | Microsoft 365, Gmail |

Deployment models: **public** (shared provider), **private** (one organisation), **hybrid** (a mix) and **community** (shared by organisations with common needs).

### 4.3 Segmentation and VLANs

Segmenting a network into smaller parts improves **performance** (smaller broadcast domains), **security** (departments can be isolated) and **management**.

- A **collision domain** is where frames can collide; every switch port is its own collision domain.
- A **broadcast domain** is where a broadcast reaches; routers (and VLANs) separate broadcast domains.

A **VLAN** (virtual LAN) groups switch ports into a separate logical network at layer 2, whatever their physical location. Each VLAN is its own broadcast domain and normally its own subnet: VLAN 10 Admin on 192.168.20.128/26, VLAN 20 Medical on 192.168.20.0/25, and so on.

| Term | Meaning |
| --- | --- |
| **Access port** | belongs to one VLAN; connects an end device |
| **Trunk port** | carries many VLANs between switches, or to a router |
| **802.1Q tagging** | a 4-byte tag added to frames on a trunk saying which VLAN they belong to |
| **Native VLAN** | the VLAN whose frames cross a trunk untagged (default VLAN 1; change it for security) |
| **Inter-VLAN routing** | devices in different VLANs need a router or layer 3 switch to communicate: **router-on-a-stick** (one router port with sub-interfaces per VLAN) or a **layer 3 switch** |

### 4.4 WAN connections

| Connection | How it works | Pros | Cons |
| --- | --- | --- | --- |
| **Leased line** | a dedicated point-to-point circuit rented from a provider | guaranteed bandwidth, private, predictable | expensive, and each new site needs its own line |
| **MPLS** | the provider's network forwards packets using short labels instead of full IP lookups | connects many sites, supports QoS for voice and video, provider-managed | costly, contract-bound, depends on one provider |
| **DSL / fibre broadband (FTTH)** | internet access over phone lines or fibre | cheap, widely available | shared, best-effort |
| **Cable** | broadband over coaxial TV cable | good speeds | shared with neighbours |
| **Cellular (LTE/5G)** | mobile network | quick to deploy, good backup | data caps, variable speed |
| **Satellite** | via orbiting satellites | reaches remote areas | high latency (less with low-earth-orbit services) |
| **VPN over the internet** | an encrypted tunnel (IPsec or TLS) across a public connection | cheap, secure | performance depends on the internet |
| **SD-WAN** | software that combines several links (fibre, LTE) and picks the best path per application | cheaper than MPLS, flexible | needs management |

WAN topologies: **point-to-point** (two sites), **hub-and-spoke** (branches connect through a head office), **mesh** (sites connect to each other; full mesh is most resilient).

### 4.5 Router types

An **autonomous system (AS)** is a network under one organisation's control, such as an ISP or a large company.

| Router | Role |
| --- | --- |
| **Core (interior) router** | routes traffic between networks inside one autonomous system; high-throughput |
| **Edge (border) router** | sits at the boundary of an autonomous system, connecting it to outside networks such as an ISP |
| **Exterior router** | routes traffic between autonomous systems on the internet's backbone; run by ISPs and carriers |

### 4.6 Routing and routing protocols

A router forwards each packet using its **routing table**: destination networks, the next hop and a metric. **Static routes** are typed by hand (simple, secure, but don't adapt); **dynamic routing protocols** let routers learn and update routes automatically. **Convergence** is the time for all routers to agree after a change.

| Protocol | Type | Scope | Metric | Notes |
| --- | --- | --- | --- | --- |
| **RIP** | distance-vector | inside an AS (IGP) | hop count (max 15) | old, slow to converge, small networks |
| **OSPF** | link-state | inside an AS (IGP) | cost, based on bandwidth | open standard, scales with areas |
| **EIGRP** | advanced distance-vector (hybrid) | inside an AS (IGP) | bandwidth and delay | originally Cisco-only |
| **BGP** | path-vector | between ASes (EGP) | path attributes | the routing protocol of the internet |

### 4.7 OSPF characteristics

A 2025 paper asked for five. Learn eight:

1. **Link-state** protocol: each router learns the whole topology, not just neighbours' routes.
2. Uses **Dijkstra's shortest path first (SPF)** algorithm to calculate the best routes.
3. Metric is **cost**, calculated from link bandwidth (faster links cost less).
4. **Fast convergence**, because routers flood link-state updates as soon as something changes.
5. Sends updates only when changes occur (plus small hello packets), using multicast (224.0.0.5 and 224.0.0.6), not regular full-table broadcasts.
6. Supports **areas**, with **area 0** as the backbone, to limit update traffic in large networks.
7. **No hop-count limit** and supports **VLSM/CIDR**.
8. An **open standard**, so it works between vendors; supports authentication; needs more CPU and memory than RIP.

### Practice questions

1. Explain the role of the distribution layer and draw the three-tier model. (6)
2. Give four advantages of virtualisation. (4)
3. Distinguish type 1 and type 2 hypervisors. (4)
4. Distinguish core, edge and exterior routers. (6)
5. List five characteristics of OSPF. (5)
6. Compare a leased line with MPLS. (4)
7. Explain what a VLAN is and why a clinic would use VLANs. (4)

**Model answers**

1. The distribution layer aggregates the access-layer switches and connects them to the core. It applies policy: routing between VLANs, access control lists, QoS, and redundant links towards the core. (Draw the diagram in 4.1 with all three layers labelled.)
2. Fewer physical servers, lowering hardware, power and space costs; better use of hardware resources; isolation between VMs; quick provisioning and snapshots; simpler backup and disaster recovery (any four).
3. A type 1 hypervisor runs directly on the hardware with no host OS, giving better performance and security, e.g. ESXi or Hyper-V in data centres. A type 2 hypervisor runs as an application inside a host OS, e.g. VirtualBox on a laptop, suitable for testing.
4. Core (interior) routers route traffic between networks within one autonomous system. Edge (border) routers connect an autonomous system to outside networks such as an ISP. Exterior routers route between autonomous systems on the internet backbone.
5. Any five from 4.7.
6. A leased line is a dedicated private circuit between two sites with guaranteed bandwidth, but it's expensive and point-to-point. MPLS is a provider-managed network that forwards labelled packets between many sites, with QoS for voice and video; it scales better for multi-site organisations but ties you to one provider's contract.
7. A VLAN is a logical group of switch ports forming a separate layer 2 network and broadcast domain, independent of physical location. A clinic would separate Admin, Medical and Guest traffic so visitors can't reach patient systems, reduce broadcast traffic, and apply different security policies.

## Unit 6: security, risk, AAA and incident response (week 7)

Unit 6 matches West chapters 10 to 12. Past papers asked about AAA (9 marks), the six incident response stages, and vulnerability assessment versus penetration testing.

### 6.1 Core concepts

- The **CIA triad** is the three goals of security: **confidentiality** (only authorised people see data), **integrity** (data isn't altered without authorisation) and **availability** (systems work when needed).
- A **vulnerability** is a weakness (an unpatched server). A **threat** is something that could exploit it (ransomware). An **exploit** is the actual attack. **Risk** is the likelihood and impact of a threat exploiting a vulnerability.
- **Risk management** means identifying assets, assessing risks, then choosing to reduce, transfer (e.g. insurance), avoid or accept each one.

### 6.2 Vulnerability assessment versus penetration testing

|  | Vulnerability assessment | Penetration test |
| --- | --- | --- |
| Goal | find and list as many weaknesses as possible | prove whether weaknesses can actually be exploited, as an attacker would |
| Method | mostly automated scanning (e.g. Nessus, nmap) | manual, skilled attempts to break in, often using the scan results |
| Result | a prioritised list of vulnerabilities to fix | evidence of what an attacker could reach, and how |
| Risk to systems | low | higher: real attacks can disrupt systems, so it needs written permission and agreed scope |
| Frequency | regularly (e.g. monthly) | periodically (e.g. yearly) or after big changes |

Related terms: a **red team** attacks, a **blue team** defends; a **posture assessment** reviews the organisation's overall security; a **honeypot** is a decoy system to lure and study attackers.

### 6.3 Common attacks

| Attack | What it does |
| --- | --- |
| **Malware** | malicious software: a **virus** attaches to files and needs a user to run it; a **worm** spreads by itself across networks; a **trojan** hides inside legitimate-looking software; **ransomware** encrypts files and demands payment |
| **Phishing** | fake emails or sites trick users into revealing credentials; **spear phishing** targets specific people |
| **Social engineering** | manipulating people: pretending to be IT support, **tailgating** through a secure door |
| **DoS / DDoS** | floods a target with traffic so legitimate users can't reach it; DDoS uses many machines (a **botnet**) |
| **Man-in-the-middle (on-path)** | an attacker secretly relays and reads or alters traffic between two parties |
| **ARP spoofing** | fake ARP replies link the attacker's MAC to the gateway's IP, redirecting local traffic |
| **DNS poisoning** | false DNS records send users to malicious sites |
| **Rogue DHCP server** | hands out wrong gateway or DNS settings to redirect traffic |
| **Brute force / dictionary attack** | tries many passwords until one works |
| **Insider threat** | a staff member misuses their access |

### 6.4 AAA

**AAA** is the framework for controlling access to a network.

|  | Question it answers | How | Example |
| --- | --- | --- | --- |
| **Authentication** | Who are you? | verifying identity with passwords, certificates, biometrics; **MFA** combines two or more factors: something you **know** (password), **have** (phone app, smart card), **are** (fingerprint) | a lecturer logs in with a password and an authenticator code |
| **Authorisation** | What may you do? | permissions, applying **least privilege** (only the access needed) and **role-based access control** (rights by role) | students can read course files; only lecturers can edit marks |
| **Accounting** | What did you do? | logging and auditing activity: logins, resources used, changes, duration | a log shows who changed a firewall rule and when |

AAA protocols: **RADIUS** (common for Wi-Fi and VPN logins; combines authentication and authorisation), **TACACS+** (Cisco; separates all three, often for device administration), **Kerberos** (ticket-based, used by Active Directory), **LDAP** (directory lookups).

### 6.5 Incident response stages

West describes six stages. Learn them in order:

1. **Preparation:** have a response plan, a team with roles, contact lists, tools, backups and training before anything happens.
2. **Detection and identification:** notice the incident (alerts, logs, user reports), confirm it's real, and determine its type and scope.
3. **Containment:** stop it spreading: isolate infected machines, disable compromised accounts, block malicious IPs. Preserve evidence.
4. **Remediation (eradication):** remove the cause: delete malware, patch the vulnerability, reset credentials.
5. **Recovery:** restore systems from clean backups, return them to service and monitor closely.
6. **Review (lessons learned):** analyse what happened, how well the response worked, and update policies and defences.

### 6.6 Security in network design

| Control | What it does |
| --- | --- |
| **Firewall** | filters traffic by rules. Packet-filtering checks addresses and ports; **stateful** firewalls track connections; **next-generation (NGFW)** firewalls inspect applications |
| **ACL** (access control list) | a list of permit and deny rules on a router or firewall interface |
| **DMZ** | a separate zone between the internet and the internal network for public servers (web, email) |
| **IDS / IPS** | an intrusion **detection** system alerts on suspicious traffic; an intrusion **prevention** system also blocks it |
| **VPN** | encrypts traffic across the internet, site to site or for remote users |
| **NAC** (network access control) | checks a device (patched, antivirus running) before letting it join |
| **Port security** | limits which MAC addresses may use a switch port |
| **Proxy server** | makes requests on users' behalf; filters and caches web traffic |
| **Device hardening** | change default passwords, disable unused ports and services, keep firmware patched |
| **Physical security** | locked rooms, badge access, CCTV, mantraps |

### 6.7 Performance, backups and recovery

- **Backups:** **full** copies everything; **incremental** copies changes since the last backup of any kind (fast to make, slow to restore); **differential** copies changes since the last full backup (middle ground). The **3-2-1 rule**: 3 copies, on 2 types of media, 1 off-site.
- **RPO** (recovery point objective): how much data you can afford to lose, e.g. 1 hour. **RTO** (recovery time objective): how quickly service must return, e.g. 4 hours.
- **Fault tolerance** and **redundancy**: duplicate links, power supplies, RAID disks, clustered servers, load balancers, UPS and generators.
- **Recovery sites:** a **hot site** is fully equipped and ready almost immediately; a **warm site** has hardware but needs data restored; a **cold site** is space and power only.
- **QoS** (quality of service) prioritises traffic such as voice over less urgent traffic.

### Practice questions

1. Explain the three components of AAA, with an example of each. (9)
2. List and describe the six stages of incident response. (12)
3. Distinguish a vulnerability assessment from a penetration test. (4)
4. Distinguish an IDS from an IPS. (2)
5. Explain the difference between a virus and a worm. (2)
6. A company backs up fully on Sunday and incrementally Monday to Saturday. The server fails on Thursday. Which backups are needed to restore? (3)

**Model answers**

1. Authentication verifies who a user is, e.g. a password plus an authenticator code (MFA). Authorisation decides what the authenticated user may access, e.g. a student can read course material but not edit marks, following least privilege. Accounting records what users did, e.g. logs of logins and configuration changes for auditing.
2. Preparation, detection and identification, containment, remediation, recovery and review, each described as in 6.5 (two marks each: name and description).
3. A vulnerability assessment uses mainly automated scanning to identify and list weaknesses, with little risk to systems. A penetration test actively tries to exploit weaknesses as an attacker would, to prove what could be reached; it needs written authorisation and may disrupt systems.
4. An IDS monitors traffic and raises alerts on suspicious activity but doesn't stop it; an IPS sits in the traffic path and can block it automatically.
5. A virus attaches to a file and spreads only when a user runs it; a worm spreads across networks by itself, without user action.
6. Sunday's full backup, then the incremental backups from Monday, Tuesday and Wednesday, restored in order. (Thursday's changes before the failure are lost.)

## Mock exam: 100 marks, 2 hours (week 8)

This mock follows the format of the 2025 CONE5111 finals: closed book, calculator allowed, 10 minutes' reading, multiple choice plus long answers, with a 10–15 mark subnetting question. Write full sentences in Questions 2–7.

### Question 1: multiple choice (20 marks, 1 each)

| # | Question | (a) | (b) | (c) | (d) |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Routers operate at which OSI layer? | 1 | 2 | 3 | 4 |
| 1.2 | The PDU at layer 2 is a: | bit | frame | packet | segment |
| 1.3 | HTTPS uses port: | 80 | 22 | 443 | 3389 |
| 1.4 | Which protocol assigns IP addresses automatically? | DNS | DHCP | ARP | SNMP |
| 1.5 | An address of 169.254.10.4 means: | a static address | a public address | DHCP failed (APIPA) | a loopback test |
| 1.6 | The maximum length of a copper Ethernet run is: | 55 m | 100 m | 185 m | 500 m |
| 1.7 | The IPv6 link-local prefix is: | 2000::/3 | fc00::/7 | fe80::/10 | ff00::/8 |
| 1.8 | The DNS record that identifies a mail server is: | A | CNAME | MX | PTR |
| 1.9 | Which device forwards frames using MAC addresses? | hub | switch | router | modem |
| 1.10 | The non-overlapping 2.4 GHz channels are: | 1, 5, 9 | 1, 6, 11 | 2, 7, 12 | 3, 8, 13 |
| 1.11 | Which tool lists every router on the path to a host? | ping | ipconfig | tracert | arp |
| 1.12 | A hypervisor that runs directly on hardware is: | type 1 | type 2 | hosted | a container |
| 1.13 | Usable hosts in a /27 subnet: | 14 | 30 | 32 | 62 |
| 1.14 | Encryption with a public and private key pair is: | symmetric | asymmetric | hashing | AES |
| 1.15 | The Wi-Fi security protocol that uses SAE is: | WEP | WPA | WPA2 | WPA3 |
| 1.16 | Which protocol routes between autonomous systems? | RIP | OSPF | EIGRP | BGP |
| 1.17 | Which OSI layer handles encryption and data formatting? | session | presentation | transport | application |
| 1.18 | TCP's three-way handshake is: | SYN, ACK, FIN | SYN, SYN-ACK, ACK | ACK, SYN, ACK | SYN, FIN, ACK |
| 1.19 | Which fibre suits a 40 km link? | multimode | single-mode | Cat 6a | coaxial |
| 1.20 | Isolating infected machines is which incident response stage? | preparation | containment | recovery | review |

### Question 2: models (15 marks)

2.1 Describe the function of OSI layers 1 to 4, naming a protocol or device at each. (8)

2.2 Give two advantages of client-server networks over peer-to-peer networks, and one situation where peer-to-peer is the better choice. (4)

2.3 Explain encapsulation. (3)

### Question 3: addressing and services (15 marks)

3.1 Explain global unicast, link-local and anycast IPv6 addresses. (6)

3.2 Compress `2001:0db8:0000:0000:0abc:0000:0000:0001` as far as the rules allow. (2)

3.3 Explain the roles of a primary and a secondary DNS server. (4)

3.4 Why does HTTPS use both asymmetric and symmetric encryption? (3)

### Question 4: subnetting (15 marks)

The network 192.168.40.0/24 must be divided into 10 equal subnets.

4.1 How many bits must be borrowed? (2)

4.2 Give the new prefix and subnet mask. (2)

4.3 How many usable hosts are there per subnet? (2)

4.4 Give the network address, first and last usable host, and broadcast address of the 4th subnet. (4)

4.5 Which subnet does 192.168.40.200 belong to, and what is its broadcast address? (3)

4.6 How many host bits does the mask 255.255.255.248 leave? (2)

### Question 5: tools and troubleshooting (10 marks)

5.1 A user reports "no internet". Describe, in order, four commands you'd use to find the fault, and what each result would tell you. (8)

5.2 Explain what nmap is used for. (2)

### Question 6: architecture and WANs (13 marks)

6.1 Draw the three-tier hierarchical model and explain the role of the distribution layer. (5)

6.2 Give four advantages of virtualisation. (4)

6.3 Compare a leased line with MPLS for a company with five branches. (4)

### Question 7: security (12 marks)

7.1 Explain AAA with an example of each part. (6)

7.2 Distinguish a vulnerability assessment from a penetration test. (4)

7.3 Distinguish an IDS from an IPS. (2)

### Memo

**Question 1:** 1.1 c · 1.2 b · 1.3 c · 1.4 b · 1.5 c · 1.6 b · 1.7 c · 1.8 c · 1.9 b · 1.10 b · 1.11 c · 1.12 a · 1.13 b · 1.14 b · 1.15 d · 1.16 d · 1.17 b · 1.18 b · 1.19 b · 1.20 b

**Question 2**

- 2.1 Two marks per layer (function + example). Physical: transmits raw bits as signals over a medium (cables, hubs). Data link: delivers frames on the local network using MAC addresses, with error detection (Ethernet, switches). Network: logical IP addressing and routing between networks (IP, routers). Transport: end-to-end delivery using ports, segmentation and, with TCP, reliability (TCP, UDP).
- 2.2 Centralised security and accounts; central backups; scales to many users (any two, 1 each). Peer-to-peer suits a small home or office of a few computers with no budget for a server (2).
- 2.3 As data passes down the layers on the sending device, each layer adds its own header (and layer 2 a trailer) around the data from the layer above (2); the receiver strips them off in reverse, called decapsulation (1).

**Question 3**

- 3.1 Two marks each: global unicast is public and routable on the internet (starts 2 or 3); link-local (fe80::/10) is configured automatically and works only on the local segment; anycast is one address shared by several devices, with traffic delivered to the nearest one.
- 3.2 `2001:db8::abc:0:0:1` (1 for dropping leading zeros, 1 for using `::` once). When two zero runs are the same length, either may be compressed, but only one.
- 3.3 The primary holds the master, editable copy of the zone's records (2). The secondary holds a read-only copy obtained by zone transfer and answers queries if the primary fails or is busy (2).
- 3.4 Asymmetric encryption solves securely exchanging a key over an untrusted network but is slow (1.5); once a session key is agreed, symmetric encryption encrypts the actual data quickly (1.5).

**Question 4**

- 4.1 2³ = 8 is too few; 2⁴ = 16 ≥ 10, so 4 bits (2)
- 4.2 /28, 255.255.255.240 (2)
- 4.3 2⁴ − 2 = 14 (2)
- 4.4 Block 16: subnets .0, .16, .32, .48. Network 192.168.40.48 (1), first host .49 (1), last host .62 (1), broadcast .63 (1)
- 4.5 200 lies in 192–207: subnet 192.168.40.192 (1.5), broadcast 192.168.40.207 (1.5)
- 4.6 248 = 11111000, so 3 host bits (2)

**Question 5**

- 5.1 Two marks each, for example: `ipconfig /all` (a 169.254 address means DHCP failure; check gateway and DNS settings); `ping` the default gateway (failure means a local network fault: cable, switch, Wi-Fi); `ping 8.8.8.8` (failure with the gateway working points to the router or ISP); `nslookup www.google.com` (IP works but names fail means a DNS problem). `tracert` is also acceptable.
- 5.2 nmap scans a network to discover live hosts, open ports and running services, for inventory and security auditing (2).

**Question 6**

- 6.1 Diagram with core, distribution and access layers labelled and linked (2). The distribution layer aggregates access switches, connects them to the core, and applies policy: inter-VLAN routing, ACLs, QoS and redundancy (3).
- 6.2 Any four: lower hardware, power and space costs; better resource use; VM isolation; fast provisioning and snapshots; easier backup and disaster recovery; safe testing.
- 6.3 A leased line gives each pair of sites dedicated, guaranteed bandwidth but is expensive and would need many separate lines for five branches (2). MPLS connects all five through the provider's network with QoS for voice and video, scales more easily, but ties the company to one provider and still costs more than internet VPNs (2).

**Question 7**

- 7.1 Two marks each: authentication verifies identity (password plus OTP); authorisation sets what the user may do (read-only access to a share, least privilege); accounting logs what they did (an audit log of logins and changes).
- 7.2 A vulnerability assessment uses mostly automated scans to find and list weaknesses, with low risk (2). A penetration test actively exploits weaknesses as an attacker would, to show real impact, and needs written permission (2).
- 7.3 An IDS detects and alerts; an IPS sits inline and can also block the traffic (2).

A mark of 50 passes; aim for 70 or more before semester starts.
