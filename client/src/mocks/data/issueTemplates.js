/**
 * 53 distinct, realistic issue templates (in addition to the 7 curated issues
 * for primary student Aarav Mehta in issues.js, giving 60 unique issues total).
 * Written in plain, properly punctuated college-student voice (README §8.2).
 */
export const ISSUE_TEMPLATES = [
  // ELEC (8)
  {
    categoryId: 'ELEC',
    roomId: 'rm_a_101',
    title: 'Two front tube lights flickering in A-101',
    description:
      'The tube lights directly above the whiteboard blink continuously during morning lectures and make it hard to read notes.',
  },
  {
    categoryId: 'ELEC',
    roomId: 'rm_a_1_cor',
    title: 'Exposed switchboard cover on Block A first floor',
    description:
      'The plastic faceplate near the stairs has come off, leaving live screw terminals accessible right next to the railing.',
  },
  {
    categoryId: 'ELEC',
    roomId: 'rm_h1_3_cor',
    title: 'Corridor night lamp dead outside H1-308',
    description:
      'The third-floor hostel corridor stays completely dark after 8 pm because the overhead LED fixture stopped working three days ago.',
  },
  {
    categoryId: 'ELEC',
    roomId: 'rm_lib_read',
    title: 'Charging sockets not powered at reading hall tables',
    description:
      'The entire north row of wall sockets in the Reading Hall has no power, so laptops cannot be charged during study hours.',
  },
  {
    categoryId: 'ELEC',
    roomId: 'rm_b_204',
    title: 'AC unit tripping breaker whenever switched on',
    description:
      'As soon as the classroom AC is turned on in B-204, the miniature circuit breaker trips and cuts off all fans too.',
  },
  {
    categoryId: 'ELEC',
    roomId: 'rm_out_gate',
    title: 'Main gate floodlight out since last storm',
    description:
      'The left pole floodlight above the pedestrian entry stays off all night, making the gate entrance very dim for late buses.',
  },
  {
    categoryId: 'ELEC',
    roomId: 'rm_spt_gym',
    title: 'Exhaust fan jammed inside the sports complex gym',
    description:
      'The east-side exhaust fan hums loudly without spinning and smells faintly warm when left switched on.',
  },
  {
    categoryId: 'ELEC',
    roomId: 'rm_c_002',
    title: 'Burning smell from power strip in Hardware Lab',
    description:
      'Workbench 4 power strip gets hot quickly and smells like melting plastic whenever oscilloscopes are plugged in.',
  },

  // PLMB (8)
  {
    categoryId: 'PLMB',
    roomId: 'rm_h1_2_wr',
    title: 'Washbasin tap running continuously in H1-2-WR',
    description:
      'The middle sink tap will not shut off completely and wastes clean water all night across the second-floor washroom.',
  },
  {
    categoryId: 'PLMB',
    roomId: 'rm_h2_3_wr',
    title: 'Zero water pressure in H2 third-floor showers',
    description:
      'Since yesterday evening, taps in the third-floor washroom only trickle out a thin stream, especially during the 8 am rush.',
  },
  {
    categoryId: 'PLMB',
    roomId: 'rm_caf_wc',
    title: 'Water cooler drain overflowing onto cafeteria floor',
    description:
      'The drip tray pipe under the main cooler is choked, forming a slippery puddle right where students queue for lunch.',
  },
  {
    categoryId: 'PLMB',
    roomId: 'rm_a_g_wr_m',
    title: 'Leaking flush valve in Block A ground washroom',
    description:
      'The second stall flush tank keeps refilling nonstop and leaks steady water onto the floor tiles behind the seat.',
  },
  {
    categoryId: 'PLMB',
    roomId: 'rm_a_g_wr_f',
    title: 'Blocked floor drain inside A-G-WR-F',
    description:
      'Dirty water pools around the washbasin area and does not drain even hours after the washroom is mopped.',
  },
  {
    categoryId: 'PLMB',
    roomId: 'rm_c_g_wr',
    title: 'Pipe joint dripping under sink in Lab Complex C',
    description:
      'The elbow pipe underneath the left handwash basin drips constantly whenever someone runs the tap.',
  },
  {
    categoryId: 'PLMB',
    roomId: 'rm_h1_g_mess',
    title: 'Handwash fountain leaking near hostel mess entrance',
    description:
      'Water seeps from the base of the steel wash trough and makes the mess doorway muddy after every meal.',
  },
  {
    categoryId: 'PLMB',
    roomId: 'rm_spt_ch',
    title: 'Broken shower head in sports changing room',
    description:
      'The shower head snapped off the wall pipe and sprays water straight sideways across the dry bench area.',
  },

  // FURN (8)
  {
    categoryId: 'FURN',
    roomId: 'rm_a_201',
    title: 'Front row desk frame cracked in A-201',
    description:
      'The metal leg weld on the second bench from the door has split open, causing the tabletop to tilt sharply.',
  },
  {
    categoryId: 'FURN',
    roomId: 'rm_b_102',
    title: 'Loose wooden hinge on classroom door B-102',
    description:
      'The top door hinge screws pulled out of the frame, so the door drags along the floor and refuses to latch.',
  },
  {
    categoryId: 'FURN',
    roomId: 'rm_h2_104',
    title: 'Cupboard latch broken inside room H2-104',
    description:
      'The steel almirah handle came loose and the locking rod will not engage, leaving personal belongings unsecured.',
  },
  {
    categoryId: 'FURN',
    roomId: 'rm_lib_ref',
    title: 'Three study chairs have wobbly armrests in Reference',
    description:
      'Chairs along table 5 lean sideways when seated, and one chair is missing a rubber foot cap.',
  },
  {
    categoryId: 'FURN',
    roomId: 'rm_caf_seat',
    title: 'Rusted sharp edge on outdoor cafeteria table',
    description:
      'The laminate edging peeled off corner table 7, exposing a jagged metal strip that snags sleeves and bags.',
  },
  {
    categoryId: 'FURN',
    roomId: 'rm_adm_acc',
    title: 'Cracked floor tile right before Accounts counter',
    description:
      'A large ceramic tile broke in half and lifts slightly when stepped on, creating a tripping hazard for visitors.',
  },
  {
    categoryId: 'FURN',
    roomId: 'rm_a_401',
    title: 'Window glass pane rattling and cracked in A-401',
    description:
      'The corner windowpane has a diagonal crack that vibrates loudly in the wind and looks unsafe during heavy rain.',
  },
  {
    categoryId: 'FURN',
    roomId: 'rm_out_path_c',
    title: 'Uneven paving stones on pathway near C Block',
    description:
      'Three concrete paver blocks sank near the drainage grate, leaving a deep gap that collects rainwater.',
  },

  // HKSP (8)
  {
    categoryId: 'HKSP',
    roomId: 'rm_a_3_wr',
    title: 'Third-floor washroom in Block A needs deep cleaning',
    description:
      'The floor has strong odour and soap dispenser is empty despite morning classes using it throughout the day.',
  },
  {
    categoryId: 'HKSP',
    roomId: 'rm_h1_1_wr',
    title: 'Overflowing dustbin left inside H1 first-floor washroom',
    description:
      'The waste bin has not been cleared since the weekend and litter is spilling out beside the mirror counter.',
  },
  {
    categoryId: 'HKSP',
    roomId: 'rm_caf_cnt',
    title: 'Food waste piling up behind cafeteria serving counter',
    description:
      'Open crates of scraps attract flies around the side exit and create a foul smell near the seating benches.',
  },
  {
    categoryId: 'HKSP',
    roomId: 'rm_c_3_cor',
    title: 'Thick dust and cobwebs along C Block 3rd floor corridor',
    description:
      'Construction dust from last week still coats the window ledges and staircase railing outside the Networks Lab.',
  },
  {
    categoryId: 'HKSP',
    roomId: 'rm_b_g_lobby',
    title: 'Spilled coffee stain drying across Block B lobby',
    description:
      'A large sticky spill near the notice board has turned slippery and needs mopping with detergent.',
  },
  {
    categoryId: 'HKSP',
    roomId: 'rm_h2_g_common',
    title: 'Common room sofa cushions stained and dusty',
    description:
      'The fabric seating in Girls Hostel H2 common room has accumulated dirt and needs vacuuming this week.',
  },
  {
    categoryId: 'HKSP',
    roomId: 'rm_out_lawn',
    title: 'Litter scattered across Central Lawn benches',
    description:
      'Plastic wrappers and paper cups were left around the shaded benches after yesterday evening student gathering.',
  },
  {
    categoryId: 'HKSP',
    roomId: 'rm_a_410',
    title: 'Chalk dust buildup and unclean board in A-410',
    description:
      'The green board has ghost marks across the center and the chalk tray overflows onto the podium.',
  },

  // ITNW (8)
  {
    categoryId: 'ITNW',
    roomId: 'rm_c_305',
    title: 'Lab Wi-Fi dropping every ten minutes in C-305',
    description:
      'Students connected to the Networks Lab access point lose SSH sessions repeatedly while running packet capture exercises.',
  },
  {
    categoryId: 'ITNW',
    roomId: 'rm_lib_dig',
    title: 'No internet on systems 12 to 18 in Digital Library',
    description:
      'Seven desktops show limited Ethernet connectivity even after rebooting, blocking access to IEEE journals.',
  },
  {
    categoryId: 'ITNW',
    roomId: 'rm_c_101',
    title: 'Ethernet wall port dead at Programming Lab row 3',
    description:
      'The RJ45 jack for PC-14 has a broken clip and does not register any link light when plugged into the switch.',
  },
  {
    categoryId: 'ITNW',
    roomId: 'rm_h1_402',
    title: 'Very weak hostel Wi-Fi signal on H1 fourth floor',
    description:
      'Pages time out constantly inside rooms 401 to 406 because the corridor router appears stuck on amber.',
  },
  {
    categoryId: 'ITNW',
    roomId: 'rm_h2_2_cor',
    title: 'H2 second-floor repeater blinking red since Sunday',
    description:
      'The ceiling access point keeps rebooting itself and cannot hold a stable connection for online quizzes.',
  },
  {
    categoryId: 'ITNW',
    roomId: 'rm_b_310',
    title: 'Portal login page unreachable from Block B Project Room',
    description:
      'Internal DNS fails to resolve the campus LMS inside B-310 even though external sites load slowly.',
  },
  {
    categoryId: 'ITNW',
    roomId: 'rm_adm_exam',
    title: 'Network printer offline at Exam Cell desk',
    description:
      'Hall ticket batch jobs stay queued indefinitely because the shared laser printer dropped off the LAN.',
  },
  {
    categoryId: 'ITNW',
    roomId: 'rm_c_206',
    title: 'GPU server cabinet switch showing high packet loss',
    description:
      'Training datasets fail to mount over the lab intranet during afternoon slots with constant timeouts.',
  },

  // CLEQ (7)
  {
    categoryId: 'CLEQ',
    roomId: 'rm_b_g_sem',
    title: 'Seminar hall ceiling projector shows yellow tint',
    description:
      'The HDMI feed looks heavily washed out in yellow, making charts and code slides impossible to distinguish.',
  },
  {
    categoryId: 'CLEQ',
    roomId: 'rm_a_001',
    title: 'Podium collar mic crackling in Lecture Hall 1',
    description:
      'The wireless lapel mic cuts out whenever the lecturer turns sideways, causing loud static pops on the speakers.',
  },
  {
    categoryId: 'CLEQ',
    roomId: 'rm_a_002',
    title: 'Motorized projection screen stuck halfway in A-002',
    description:
      'Pressing the down button makes a grinding click and the canvas hangs crooked above the whiteboard.',
  },
  {
    categoryId: 'CLEQ',
    roomId: 'rm_c_104',
    title: 'HDMI cable missing at instructor desk in C-104',
    description:
      'The podium HDMI cable was pulled from the floor box, leaving no way to connect laptops for lab demos.',
  },
  {
    categoryId: 'CLEQ',
    roomId: 'rm_a_302',
    title: 'Whiteboard surface permanently stained in A-302',
    description:
      'Someone used a permanent marker across the middle section and regular dusters cannot erase it.',
  },
  {
    categoryId: 'CLEQ',
    roomId: 'rm_b_201',
    title: 'Wall speaker on left side buzzing during videos',
    description:
      'Low-frequency audio causes a loud rattling buzz from the front-left speaker mounted near the door.',
  },
  {
    categoryId: 'CLEQ',
    roomId: 'rm_adm_aud',
    title: 'Auditorium stage spotlight flickering on lectern',
    description:
      'The overhead warm spotlight above the main podium pulses rapidly whenever the dimmer is above half.',
  },

  // OTHR (6)
  {
    categoryId: 'OTHR',
    roomId: 'rm_out_p1',
    title: 'Bike parking lane sign bent and lying near curb',
    description:
      'The metal two-wheeler sign at Parking P1 snapped off its base pole and could puncture a tyre if missed.',
  },
  {
    categoryId: 'OTHR',
    roomId: 'rm_a_2_cor',
    title: 'Department notice board glass sliding off rail',
    description:
      'The right glass panel on the second-floor notice board does not lock and slides open when brushed past.',
  },
  {
    categoryId: 'OTHR',
    roomId: 'rm_h1_g_common',
    title: 'Water purifier cartridge indicator flashing red',
    description:
      'The hostel common room drinking purifier shows replace-filter alert and water tastes noticeably metallic.',
  },
  {
    categoryId: 'OTHR',
    roomId: 'rm_spt_court',
    title: 'Badminton court net pole leaning inward dangerously',
    description:
      'The floor socket clamp on the north post is loose so the metal pole leans toward the court whenever tensioned.',
  },
  {
    categoryId: 'OTHR',
    roomId: 'rm_lib_per',
    title: 'Fire extinguisher tag missing near Periodicals rack',
    description:
      'The ABC cylinder mounted beside the periodicals entrance has no inspection tag or pressure gauge reading.',
  },
  {
    categoryId: 'OTHR',
    roomId: 'rm_out_gate',
    title: 'Visitor register canopy torn after wind gust',
    description:
      'One corner tie of the security desk shade sheet ripped loose and flaps into the sidewalk path.',
  },
]
