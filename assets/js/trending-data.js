/* ==========================================================================
   TrustRoute — Trending data
   Edit this file to update trending.html (and the homepage teaser).
   IMPORTANT: these are illustrative sample values, not live app statistics.
   Replace with real numbers from the app's analytics when available.
   ========================================================================== */
window.TR_TRENDING = {
  updated: "Week of 7 Dec 2026",
  isSample: true,

  cities: ["Bengaluru", "Delhi NCR", "Mumbai", "Hyderabad", "Pune", "Chennai"],

  /* growth = % change in searches vs last week (sample)
     trend  = 7 daily points used for the sparkline (sample) */
  routes: [
    { id:"blr-wf-manyata", city:"Bengaluru", from:"Whitefield", to:"Manyata Tech Park", km:24, slot:"8:00–9:30 AM", seats:3, fare:"₹90–₹140", growth:48, trend:[12,15,14,19,22,27,31], women:true,  tags:["ORR crawl skip","Tech park"] },
    { id:"blr-hsr-ecity", city:"Bengaluru", from:"HSR Layout", to:"Electronic City", km:13, slot:"8:30–9:30 AM", seats:2, fare:"₹60–₹90", growth:31, trend:[10,11,13,12,15,17,19], women:true,  tags:["Hosur Rd"] },
    { id:"blr-hebbal-bellandur", city:"Bengaluru", from:"Hebbal", to:"Bellandur (ORR)", km:21, slot:"9:00–10:00 AM", seats:3, fare:"₹80–₹120", growth:22, trend:[9,10,10,12,12,14,15], women:false, tags:["ORR"] },
    { id:"ncr-noida-cyber", city:"Delhi NCR", from:"Noida Sector 62", to:"Cyber City, Gurugram", km:42, slot:"7:30–9:00 AM", seats:3, fare:"₹150–₹220", growth:57, trend:[8,11,13,18,21,26,33], women:true,  tags:["Long haul","DND + NH48"] },
    { id:"ncr-dwarka-aerocity", city:"Delhi NCR", from:"Dwarka", to:"Aerocity", km:11, slot:"9:00–10:00 AM", seats:2, fare:"₹50–₹80", growth:29, trend:[7,8,9,9,11,12,14], women:true,  tags:["Short hop"] },
    { id:"ncr-indira-sec135", city:"Delhi NCR", from:"Indirapuram", to:"Noida Sector 135", km:24, slot:"8:30–9:30 AM", seats:3, fare:"₹90–₹130", growth:18, trend:[10,10,11,11,12,12,13], women:false, tags:["Expressway"] },
    { id:"mum-thane-bkc", city:"Mumbai", from:"Thane West", to:"BKC", km:25, slot:"8:00–9:00 AM", seats:3, fare:"₹110–₹160", growth:44, trend:[11,13,15,17,20,22,26], women:true,  tags:["EEH","Finance hub"] },
    { id:"mum-andheri-powai", city:"Mumbai", from:"Andheri East", to:"Powai", km:9, slot:"9:30–10:30 AM", seats:2, fare:"₹50–₹80", growth:26, trend:[9,9,10,12,12,13,15], women:true,  tags:["JVLR"] },
    { id:"mum-vashi-parel", city:"Mumbai", from:"Vashi", to:"Lower Parel", km:27, slot:"8:00–9:30 AM", seats:3, fare:"₹120–₹170", growth:19, trend:[8,9,9,10,10,11,12], women:false, tags:["Harbour side"] },
    { id:"hyd-kphb-hitec", city:"Hyderabad", from:"Kukatpally", to:"HITEC City", km:11, slot:"8:30–9:30 AM", seats:3, fare:"₹60–₹90", growth:39, trend:[10,12,13,15,17,19,22], women:true,  tags:["IT corridor"] },
    { id:"hyd-secbad-findist", city:"Hyderabad", from:"Secunderabad", to:"Financial District", km:28, slot:"8:00–9:00 AM", seats:3, fare:"₹110–₹150", growth:24, trend:[9,10,10,11,13,13,14], women:false, tags:["ORR"] },
    { id:"pune-wakad-hinjewadi", city:"Pune", from:"Wakad", to:"Hinjewadi Phase 3", km:10, slot:"8:30–9:30 AM", seats:3, fare:"₹50–₹80", growth:52, trend:[7,9,12,14,16,19,23], women:true,  tags:["Bottleneck buster"] },
    { id:"pune-kharadi-magar", city:"Pune", from:"Kharadi", to:"Magarpatta", km:8, slot:"9:00–10:00 AM", seats:2, fare:"₹40–₹70", growth:17, trend:[8,8,9,9,10,10,11], women:true,  tags:["Short hop"] },
    { id:"chn-velachery-omr", city:"Chennai", from:"Velachery", to:"Sholinganallur (OMR)", km:14, slot:"8:00–9:00 AM", seats:3, fare:"₹60–₹100", growth:35, trend:[9,11,12,13,15,17,19], women:true,  tags:["OMR"] },
    { id:"chn-tambaram-guindy", city:"Chennai", from:"Tambaram", to:"Guindy", km:17, slot:"8:30–9:30 AM", seats:2, fare:"₹70–₹100", growth:21, trend:[8,9,9,10,11,11,12], women:false, tags:["GST Rd"] }
  ],

  /* heat: 1–3 flames (sample ranking). Only real app features listed. */
  features: [
    { emoji:"🙋‍♀️", name:"Women-only matching", heat:3, blurb:"Turn it on, match only with women on your route. Comfort mode, end to end.", tone:"pink" },
    { emoji:"💬", name:"Group chat + live location", heat:3, blurb:"One trip chat and a live dot on the map. No more ‘where are you?’ call chains.", tone:"teal" },
    { emoji:"🪜", name:"Fare ladder", heat:3, blurb:"A fixed price per stop, set upfront. Zero haggling, zero awkward money talk.", tone:"lime" },
    { emoji:"⭐", name:"Reliability score", heat:2, blurb:"On-time pickups and clean cancellations, visible on every profile.", tone:"amber" },
    { emoji:"🏢", name:"Employer trust signal", heat:2, blurb:"See where your co-rider works, from their verified official email.", tone:"violet" },
    { emoji:"🪪", name:"Aadhaar eKYC", heat:2, blurb:"Verified once via a licensed provider. Raw Aadhaar number never stored.", tone:"teal" }
  ],

  /* Commuter picks — not sponsored, no affiliate links. Price bands are rough guides. */
  picks: [
    { emoji:"😷", name:"N95 / anti-pollution mask", for:"Rider", band:"₹150–₹600", why:"Winter smog + fog season. Your lungs will thank you.", pick:true, cat:"Health" },
    { emoji:"🔋", name:"10,000 mAh power bank", for:"Rider", band:"₹800–₹2,000", why:"Live location + chat + playlists = battery drain. Carry backup.", cat:"Tech" },
    { emoji:"🎧", name:"ANC earbuds", for:"Rider", band:"₹1,500–₹6,000", why:"Podcast in, honking out. Peak carpool etiquette.", cat:"Tech" },
    { emoji:"🫗", name:"Insulated steel bottle", for:"Rider", band:"₹400–₹1,200", why:"Chai stays hot through ORR traffic. No single-use plastic.", cat:"Eco" },
    { emoji:"📱", name:"Phone dashboard mount", for:"Owner", band:"₹300–₹1,000", why:"Hands-free navigation while you follow the live trip.", pick:true, cat:"Car" },
    { emoji:"📹", name:"Dashcam", for:"Owner", band:"₹2,500–₹7,000", why:"Extra peace of mind on every shared trip.", cat:"Car" },
    { emoji:"🎒", name:"Laptop backpack with rain cover", for:"Rider", band:"₹1,000–₹3,000", why:"Monsoon-proof your laptop between pickup and office.", cat:"Everyday" },
    { emoji:"🧴", name:"Pocket sanitiser + tissues", for:"Both", band:"₹50–₹200", why:"Shared ride, shared courtesy. Tiny flex, big respect.", cat:"Health" }
  ],

  /* Sample: share of weekly route searches by city (percent of trending set) */
  cityHeat: [
    { city:"Bengaluru", v:92 }, { city:"Delhi NCR", v:86 }, { city:"Mumbai", v:74 },
    { city:"Pune", v:63 }, { city:"Hyderabad", v:58 }, { city:"Chennai", v:47 }
  ],

  polls: [
    { q:"Who controls the aux?", opts:[["🚗","Driver, always"],["🗳️","Democracy"],["🤫","Silence is golden"]] },
    { q:"AC or windows down?", opts:[["❄️","AC, obviously"],["🌬️","Windows down"],["😷","Depends on the AQI"]] },
    { q:"Carpool convo level?", opts:[["🎙️","Full podcast mode"],["🙂","Small talk only"],["🎧","Earbuds in, vibes on"]] }
  ]
};
