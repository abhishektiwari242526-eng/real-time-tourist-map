// All tourist places and nearby famous places across India

export interface Place {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: PlaceCategory;
  state: string;
  city: string;
  description: string;
  rating: number;
  icon: string;
  image?: string;
  bestTime: string;
  entryFee: string;
  timing: string;
  bearing: number;
  pitch: number;
}

export type PlaceCategory = 
  | 'monument' 
  | 'temple' 
  | 'fort' 
  | 'beach' 
  | 'hill-station' 
  | 'wildlife' 
  | 'museum' 
  | 'garden' 
  | 'lake' 
  | 'mosque'
  | 'church'
  | 'palace'
  | 'waterfall'
  | 'cave'
  | 'market';

export const CATEGORY_CONFIG: Record<PlaceCategory, { label: string; color: string; emoji: string }> = {
  monument: { label: 'Monuments', color: 'bg-amber-500', emoji: '🏛️' },
  temple: { label: 'Temples', color: 'bg-orange-500', emoji: '🛕' },
  fort: { label: 'Forts', color: 'bg-red-500', emoji: '🏰' },
  beach: { label: 'Beaches', color: 'bg-cyan-500', emoji: '🏖️' },
  'hill-station': { label: 'Hill Stations', color: 'bg-emerald-500', emoji: '⛰️' },
  wildlife: { label: 'Wildlife', color: 'bg-green-600', emoji: '🦁' },
  museum: { label: 'Museums', color: 'bg-purple-500', emoji: '🏛️' },
  garden: { label: 'Gardens', color: 'bg-lime-500', emoji: '🌳' },
  lake: { label: 'Lakes', color: 'bg-blue-500', emoji: '🏞️' },
  mosque: { label: 'Mosques', color: 'bg-teal-500', emoji: '🕌' },
  church: { label: 'Churches', color: 'bg-indigo-500', emoji: '⛪' },
  palace: { label: 'Palaces', color: 'bg-pink-500', emoji: '👑' },
  waterfall: { label: 'Waterfalls', color: 'bg-sky-500', emoji: '💧' },
  cave: { label: 'Caves', color: 'bg-stone-500', emoji: '🕳️' },
  market: { label: 'Markets', color: 'bg-yellow-500', emoji: '🛒' },
};

export const TOURIST_PLACES: Place[] = [
  // ===== DELHI / NCR =====
  { id: 'taj-mahal', name: 'Taj Mahal', lat: 27.1751, lng: 78.0421, category: 'monument', state: 'Uttar Pradesh', city: 'Agra', description: 'An ivory-white marble mausoleum, one of the Seven Wonders of the World. Built by Shah Jahan in memory of Mumtaz Mahal.', rating: 4.8, icon: '🕌', image: '/images/taj-mahal.jpg', bestTime: 'Oct–Mar', entryFee: '₹50 (Indian)', timing: 'Sunrise–Sunset', bearing: -15, pitch: 55 },
  { id: 'red-fort', name: 'Red Fort', lat: 28.6562, lng: 77.2410, category: 'fort', state: 'Delhi', city: 'Delhi', description: 'Historic Mughal fort in Old Delhi. The Prime Minister hoists the national flag here every Independence Day.', rating: 4.6, icon: '🏰', image: '/images/red-fort.jpg', bestTime: 'Oct–Mar', entryFee: '₹35 (Indian)', timing: '9:30 AM–4:30 PM', bearing: 30, pitch: 50 },
  { id: 'india-gate', name: 'India Gate', lat: 28.6129, lng: 77.2295, category: 'monument', state: 'Delhi', city: 'Delhi', description: 'A 42m tall war memorial dedicated to soldiers who died in WWI. Iconic landmark of New Delhi.', rating: 4.7, icon: '🏛️', bestTime: 'Oct–Mar', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 45 },
  { id: 'qutub-minar', name: 'Qutub Minar', lat: 28.5245, lng: 77.1855, category: 'monument', state: 'Delhi', city: 'Delhi', description: '73m tall brick minaret built in 1193. UNESCO World Heritage Site and tallest brick minaret in the world.', rating: 4.5, icon: '🗼', bestTime: 'Oct–Mar', entryFee: '₹35 (Indian)', timing: '7 AM–5 PM', bearing: -30, pitch: 65 },
  { id: 'lotus-temple', name: 'Lotus Temple', lat: 28.5535, lng: 77.2588, category: 'temple', state: 'Delhi', city: 'Delhi', description: 'Bahá\'í House of Worship shaped like a lotus flower. Open to all regardless of religion.', rating: 4.5, icon: '🌸', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '9 AM–5:30 PM', bearing: -45, pitch: 45 },
  { id: 'humayuns-tomb', name: "Humayun's Tomb", lat: 28.5933, lng: 77.2507, category: 'monument', state: 'Delhi', city: 'Delhi', description: 'Mughal emperor Humayun\'s tomb, a UNESCO site. First garden-tomb on the Indian subcontinent.', rating: 4.5, icon: '🕌', bestTime: 'Oct–Mar', entryFee: '₹35 (Indian)', timing: 'Sunrise–Sunset', bearing: 20, pitch: 50 },
  { id: 'akshardham', name: 'Akshardham Temple', lat: 28.6127, lng: 77.2773, category: 'temple', state: 'Delhi', city: 'Delhi', description: 'A magnificent Hindu temple complex showcasing millennia of traditional Hindu and Indian culture.', rating: 4.7, icon: '🛕', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '9:30 AM–6:30 PM', bearing: 10, pitch: 55 },
  { id: 'chandni-chowk', name: 'Chandni Chowk', lat: 28.6505, lng: 77.2303, category: 'market', state: 'Delhi', city: 'Delhi', description: 'One of the oldest and busiest markets in Old Delhi, famous for street food, spices, and textiles.', rating: 4.3, icon: '🛒', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '10 AM–8 PM', bearing: 0, pitch: 40 },
  { id: 'jamamasjid', name: 'Jama Masjid', lat: 28.6507, lng: 77.2334, category: 'mosque', state: 'Delhi', city: 'Delhi', description: 'One of the largest mosques in India, built by Mughal Emperor Shah Jahan between 1644 and 1656.', rating: 4.5, icon: '🕌', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '7 AM–12 PM, 1:30–6:30 PM', bearing: 15, pitch: 50 },

  // ===== RAJASTHAN =====
  { id: 'hawa-mahal', name: 'Hawa Mahal', lat: 26.9239, lng: 75.8267, category: 'palace', state: 'Rajasthan', city: 'Jaipur', description: 'The "Palace of Winds" with 953 small windows (jharokhas). Built in 1799 from red and pink sandstone.', rating: 4.6, icon: '🏰', image: '/images/hawa-mahal.jpg', bestTime: 'Oct–Mar', entryFee: '₹50 (Indian)', timing: '9 AM–4:30 PM', bearing: 45, pitch: 50 },
  { id: 'amber-fort', name: 'Amber Fort', lat: 26.9855, lng: 75.8513, category: 'fort', state: 'Rajasthan', city: 'Jaipur', description: 'A majestic hilltop fort-palace with artistic Hindu elements. UNESCO World Heritage Site.', rating: 4.7, icon: '🏰', bestTime: 'Oct–Mar', entryFee: '₹100 (Indian)', timing: '8 AM–5:30 PM', bearing: 60, pitch: 55 },
  { id: 'city-palace-jaipur', name: 'City Palace Jaipur', lat: 26.9258, lng: 75.8235, category: 'palace', state: 'Rajasthan', city: 'Jaipur', description: 'Royal residence of the Maharaja of Jaipur. A blend of Rajput, Mughal, and European architecture.', rating: 4.5, icon: '👑', bestTime: 'Oct–Mar', entryFee: '₹200 (Indian)', timing: '9:30 AM–5 PM', bearing: 25, pitch: 45 },
  { id: 'lake-palace', name: 'Lake Palace (Udaipur)', lat: 24.5771, lng: 73.6798, category: 'palace', state: 'Rajasthan', city: 'Udaipur', description: 'A stunning white marble palace floating on Lake Pichola. Now a luxury heritage hotel.', rating: 4.7, icon: '👑', bestTime: 'Oct–Mar', entryFee: '₹400+', timing: '9 AM–5 PM', bearing: 30, pitch: 50 },
  { id: 'mehrangarh', name: 'Mehrangarh Fort', lat: 26.2980, lng: 73.0191, category: 'fort', state: 'Rajasthan', city: 'Jodhpur', description: 'One of the largest forts in India, towering over the Blue City of Jodhpur from a 125m high hill.', rating: 4.7, icon: '🏰', bestTime: 'Oct–Mar', entryFee: '₹100 (Indian)', timing: '9 AM–5 PM', bearing: 40, pitch: 60 },
  { id: 'jaisalmer-fort', name: 'Jaisalmer Fort', lat: 26.9124, lng: 70.9120, category: 'fort', state: 'Rajasthan', city: 'Jaisalmer', description: 'The "Golden Fort" rising from the Thar Desert. One of the few living forts in the world.', rating: 4.6, icon: '🏰', bestTime: 'Oct–Mar', entryFee: '₹50 (Indian)', timing: 'Open 24 hrs', bearing: 50, pitch: 55 },
  { id: 'ranthambore', name: 'Ranthambore National Park', lat: 26.0173, lng: 76.5026, category: 'wildlife', state: 'Rajasthan', city: 'Sawai Madhopur', description: 'One of the best places in India to spot Bengal tigers in their natural habitat.', rating: 4.5, icon: '🐅', bestTime: 'Oct–Jun', entryFee: '₹200+ (Indian)', timing: '6 AM–6 PM', bearing: 0, pitch: 35 },

  // ===== MAHARASHTRA =====
  { id: 'gateway-india', name: 'Gateway of India', lat: 18.9220, lng: 72.8347, category: 'monument', state: 'Maharashtra', city: 'Mumbai', description: 'An arch-monument built in 1924 overlooking the Arabian Sea. Mumbai\'s most iconic landmark.', rating: 4.6, icon: '🏛️', image: '/images/gateway-india.jpg', bestTime: 'Nov–Feb', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 90, pitch: 55 },
  { id: 'ajanta-caves', name: 'Ajanta Caves', lat: 20.5521, lng: 75.7033, category: 'cave', state: 'Maharashtra', city: 'Aurangabad', description: '30 rock-cut Buddhist cave monuments dating from 2nd century BCE. UNESCO World Heritage Site.', rating: 4.7, icon: '🕳️', bestTime: 'Jun–Mar', entryFee: '₹40 (Indian)', timing: '9 AM–5:30 PM', bearing: 20, pitch: 40 },
  { id: 'ellora-caves', name: 'Ellora Caves', lat: 20.0268, lng: 75.1793, category: 'cave', state: 'Maharashtra', city: 'Aurangabad', description: '34 monasteries and temples carved into a rock cliff. Features Hindu, Buddhist, and Jain monuments.', rating: 4.7, icon: '🕳️', bestTime: 'Jun–Mar', entryFee: '₹40 (Indian)', timing: '6 AM–6 PM', bearing: 15, pitch: 45 },
  { id: 'elephanta-caves', name: 'Elephanta Caves', lat: 18.9633, lng: 72.9313, category: 'cave', state: 'Maharashtra', city: 'Mumbai', description: 'Rock-cut cave temples dedicated to Lord Shiva on Elephanta Island. UNESCO World Heritage Site.', rating: 4.3, icon: '🕳️', bestTime: 'Nov–Feb', entryFee: '₹40 (Indian)', timing: '9:30 AM–5:30 PM', bearing: 45, pitch: 40 },
  { id: 'marine-drive', name: 'Marine Drive', lat: 18.9430, lng: 72.8235, category: 'beach', state: 'Maharashtra', city: 'Mumbai', description: 'A 3.6 km long boulevard along the Arabian Sea coast. Known as the "Queen\'s Necklace" at night.', rating: 4.5, icon: '🌊', bestTime: 'Nov–Feb', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 180, pitch: 30 },
  { id: 'chhatrapati-terminus', name: 'Chhatrapati Shivaji Terminus', lat: 18.9398, lng: 72.8354, category: 'monument', state: 'Maharashtra', city: 'Mumbai', description: 'A historic railway station and UNESCO World Heritage Site. Outstanding example of Victorian Gothic Revival architecture.', rating: 4.5, icon: '🚂', bestTime: 'Nov–Feb', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 45 },

  // ===== UTTAR PRADESH =====
  { id: 'agra-fort', name: 'Agra Fort', lat: 27.1794, lng: 78.0211, category: 'fort', state: 'Uttar Pradesh', city: 'Agra', description: 'A massive red sandstone fort and UNESCO site. Served as the main residence of Mughal emperors.', rating: 4.6, icon: '🏰', bestTime: 'Oct–Mar', entryFee: '₹50 (Indian)', timing: 'Sunrise–Sunset', bearing: -25, pitch: 50 },
  { id: 'varanasi-ghats', name: 'Varanasi Ghats', lat: 25.3050, lng: 83.0104, category: 'temple', state: 'Uttar Pradesh', city: 'Varanasi', description: 'The sacred riverfront ghats of Varanasi on the Ganges. One of the oldest continuously inhabited cities in the world.', rating: 4.7, icon: '🛕', image: '/images/varanasi.jpg', bestTime: 'Oct–Mar', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 35 },
  { id: 'fatehpur-sikri', name: 'Fatehpur Sikri', lat: 27.0946, lng: 77.6680, category: 'monument', state: 'Uttar Pradesh', city: 'Fatehpur Sikri', description: 'A ghost city built by Emperor Akbar. UNESCO World Heritage Site with stunning Mughal architecture.', rating: 4.4, icon: '🏛️', bestTime: 'Oct–Mar', entryFee: '₹50 (Indian)', timing: 'Sunrise–Sunset', bearing: 20, pitch: 50 },
  { id: 'lucknow-imambara', name: 'Bara Imambara', lat: 26.8718, lng: 80.9107, category: 'monument', state: 'Uttar Pradesh', city: 'Lucknow', description: 'A magnificent imambara complex famous for its labyrinthine Bhulbhulaiya and unsupported roof.', rating: 4.4, icon: '🕌', bestTime: 'Oct–Mar', entryFee: '₹50 (Indian)', timing: '6 AM–5 PM', bearing: 10, pitch: 45 },

  // ===== KERALA =====
  { id: 'alleppey-backwaters', name: 'Alleppey Backwaters', lat: 9.4981, lng: 76.3388, category: 'lake', state: 'Kerala', city: 'Alappuzha', description: 'A network of serene backwaters, lagoons, and canals. Famous for houseboat cruises through lush greenery.', rating: 4.7, icon: '🚤', bestTime: 'Sep–Mar', entryFee: 'Free (boat extra)', timing: 'Open 24 hrs', bearing: 0, pitch: 25 },
  { id: 'munnar', name: 'Munnar', lat: 10.0889, lng: 77.0595, category: 'hill-station', state: 'Kerala', city: 'Munnar', description: 'A stunning hill station in the Western Ghats famous for tea plantations, misty mountains, and waterfalls.', rating: 4.6, icon: '🍃', bestTime: 'Sep–Mar', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 30, pitch: 40 },
  { id: 'kovalam-beach', name: 'Kovalam Beach', lat: 8.4002, lng: 76.9784, category: 'beach', state: 'Kerala', city: 'Thiruvananthapuram', description: 'A crescent-shaped beach town famous for its lighthouse, Ayurvedic treatments, and surfing.', rating: 4.4, icon: '🏖️', bestTime: 'Sep–Mar', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 180, pitch: 25 },

  // ===== GOA =====
  { id: 'baga-beach', name: 'Baga Beach', lat: 15.5553, lng: 73.7486, category: 'beach', state: 'Goa', city: 'North Goa', description: 'Goa\'s most popular beach known for water sports, nightlife, shacks, and vibrant atmosphere.', rating: 4.4, icon: '🏖️', bestTime: 'Nov–Feb', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 270, pitch: 20 },
  { id: 'basilica-bom-jesus', name: 'Basilica of Bom Jesus', lat: 15.5009, lng: 73.9118, category: 'church', state: 'Goa', city: 'Old Goa', description: 'A UNESCO World Heritage Site housing the mortal remains of St. Francis Xavier. Built in 1605.', rating: 4.5, icon: '⛪', bestTime: 'Nov–Feb', entryFee: 'Free', timing: '9 AM–6:30 PM', bearing: 0, pitch: 40 },

  // ===== TAMIL NADU =====
  { id: 'meenakshi-temple', name: 'Meenakshi Amman Temple', lat: 9.9195, lng: 78.1207, category: 'temple', state: 'Tamil Nadu', city: 'Madurai', description: 'A historic Hindu temple dedicated to Goddess Meenakshi. Famous for its 14 colorful gopurams (towers).', rating: 4.7, icon: '🛕', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '5 AM–12:30 PM, 4–10 PM', bearing: 0, pitch: 55 },
  { id: 'mahabalipuram', name: 'Mahabalipuram Temples', lat: 12.6211, lng: 80.1954, category: 'temple', state: 'Tamil Nadu', city: 'Mahabalipuram', description: 'Group of 7th–8th century monuments and Shore Temple. UNESCO World Heritage Site on the Coromandel Coast.', rating: 4.5, icon: '🛕', bestTime: 'Oct–Mar', entryFee: '₹40 (Indian)', timing: '6 AM–6 PM', bearing: 90, pitch: 40 },
  { id: 'ooty', name: 'Ooty (Udhagamandalam)', lat: 11.4118, lng: 76.6948, category: 'hill-station', state: 'Tamil Nadu', city: 'Ooty', description: 'The "Queen of Hill Stations" in the Nilgiri Hills. Famous for tea gardens, toy train, and botanical gardens.', rating: 4.5, icon: '🚂', bestTime: 'Apr–Jun', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 20, pitch: 35 },

  // ===== KARNATAKA =====
  { id: 'mysore-palace', name: 'Mysore Palace', lat: 12.3051, lng: 76.6551, category: 'palace', state: 'Karnataka', city: 'Mysuru', description: 'A magnificent royal residence and one of the most visited monuments in India. Illuminated on Sundays.', rating: 4.7, icon: '👑', image: '/images/mysore-palace.jpg', bestTime: 'Oct–Mar', entryFee: '₹70 (Indian)', timing: '10 AM–5:30 PM', bearing: 20, pitch: 55 },
  { id: 'hampi', name: 'Hampi Ruins', lat: 15.3350, lng: 76.4600, category: 'monument', state: 'Karnataka', city: 'Hampi', description: 'Ruins of the Vijayanagara Empire. A UNESCO site with stunning temples, boulders, and ancient architecture.', rating: 4.7, icon: '🏛️', bestTime: 'Oct–Feb', entryFee: '₹40 (Indian)', timing: '6 AM–6 PM', bearing: 30, pitch: 45 },
  { id: 'coorg', name: 'Coorg (Kodagu)', lat: 12.3375, lng: 75.8069, category: 'hill-station', state: 'Karnataka', city: 'Madikeri', description: 'The "Scotland of India" — a lush hill district famous for coffee plantations, waterfalls, and misty hills.', rating: 4.5, icon: '☕', bestTime: 'Oct–Mar', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 15, pitch: 35 },
  { id: 'jog-falls', name: 'Jog Falls', lat: 14.2320, lng: 74.8088, category: 'waterfall', state: 'Karnataka', city: 'Shimoga', description: 'One of the highest waterfalls in India (253m). The Sharavathi River plunges in four distinct cascades.', rating: 4.4, icon: '💧', bestTime: 'Aug–Dec', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 30 },

  // ===== WEST BENGAL =====
  { id: 'victoria-memorial', name: 'Victoria Memorial', lat: 22.5448, lng: 88.3426, category: 'monument', state: 'West Bengal', city: 'Kolkata', description: 'A grand marble building dedicated to Queen Victoria. Now a museum and Kolkata\'s most iconic landmark.', rating: 4.5, icon: '🏛️', bestTime: 'Oct–Mar', entryFee: '₹30 (Indian)', timing: '10 AM–5 PM', bearing: -20, pitch: 50 },
  { id: 'howrah-bridge', name: 'Howrah Bridge', lat: 22.5851, lng: 88.3467, category: 'monument', state: 'West Bengal', city: 'Kolkata', description: 'A cantilever bridge over the Hooghly River. One of the busiest bridges in the world.', rating: 4.4, icon: '🌉', bestTime: 'Oct–Mar', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 35 },
  { id: 'sundarbans', name: 'Sundarbans National Park', lat: 21.9497, lng: 89.1833, category: 'wildlife', state: 'West Bengal', city: 'Sundarbans', description: 'The largest mangrove forest in the world and home to the Royal Bengal Tiger. UNESCO World Heritage Site.', rating: 4.6, icon: '🐅', bestTime: 'Oct–Mar', entryFee: '₹60 (Indian)', timing: '7 AM–5 PM', bearing: 0, pitch: 25 },

  // ===== MADHYA PRADESH =====
  { id: 'khajuraho', name: 'Khajuraho Temples', lat: 24.8314, lng: 79.9199, category: 'temple', state: 'Madhya Pradesh', city: 'Khajuraho', description: 'Famous for their erotic sculptures and Nagara-style architecture. UNESCO World Heritage Site.', rating: 4.6, icon: '🛕', bestTime: 'Oct–Feb', entryFee: '₹40 (Indian)', timing: '6 AM–10 PM', bearing: 10, pitch: 45 },
  { id: 'sanchi-stupa', name: 'Sanchi Stupa', lat: 23.4811, lng: 77.7394, category: 'monument', state: 'Madhya Pradesh', city: 'Sanchi', description: 'One of the oldest stone structures in India. A Buddhist complex dating back to the 3rd century BCE.', rating: 4.4, icon: '🏛️', bestTime: 'Oct–Mar', entryFee: '₹40 (Indian)', timing: '8:30 AM–5:30 PM', bearing: 0, pitch: 40 },

  // ===== GUJARAT =====
  { id: 'statue-of-unity', name: 'Statue of Unity', lat: 21.8380, lng: 73.7191, category: 'monument', state: 'Gujarat', city: 'Kevadia', description: 'The world\'s tallest statue (182m) depicting Sardar Vallabhbhai Patel. An engineering marvel.', rating: 4.6, icon: '🗽', bestTime: 'Oct–Mar', entryFee: '₹150+ (Indian)', timing: '8 AM–6 PM', bearing: 0, pitch: 65 },
  { id: 'rann-of-kutch', name: 'Rann of Kutch', lat: 23.7330, lng: 69.8590, category: 'garden', state: 'Gujarat', city: 'Kutch', description: 'A vast salt marsh desert famous for the Rann Utsav festival and stunning white landscapes under moonlight.', rating: 4.5, icon: '🌕', bestTime: 'Nov–Feb', entryFee: '₹100 (Indian)', timing: 'Open 24 hrs', bearing: 0, pitch: 20 },
  { id: 'somnath-temple', name: 'Somnath Temple', lat: 20.8879, lng: 70.4013, category: 'temple', state: 'Gujarat', city: 'Somnath', description: 'One of the twelve Jyotirlinga shrines of Lord Shiva. Located on the western coast of Gujarat.', rating: 4.6, icon: '🛕', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '6 AM–9 PM', bearing: 270, pitch: 35 },

  // ===== ODISHA =====
  { id: 'konark-temple', name: 'Konark Sun Temple', lat: 19.8876, lng: 86.0946, category: 'temple', state: 'Odisha', city: 'Konark', description: 'A 13th-century temple shaped like a giant chariot. UNESCO World Heritage Site dedicated to the Sun God.', rating: 4.6, icon: '☀️', bestTime: 'Oct–Mar', entryFee: '₹40 (Indian)', timing: '6 AM–8 PM', bearing: 90, pitch: 50 },
  { id: 'puri-jagannath', name: 'Jagannath Temple Puri', lat: 19.8045, lng: 85.8224, category: 'temple', state: 'Odisha', city: 'Puri', description: 'One of the Char Dham pilgrimage sites. Famous for the annual Rath Yatra (chariot festival).', rating: 4.6, icon: '🛕', bestTime: 'Oct–Mar', entryFee: 'Free (Hindus only)', timing: '5 AM–9 PM', bearing: 0, pitch: 45 },

  // ===== ANDHRA PRADESH / TELANGANA =====
  { id: 'charminar', name: 'Charminar', lat: 17.3616, lng: 78.4747, category: 'monument', state: 'Telangana', city: 'Hyderabad', description: 'A 16th-century mosque and monument with four grand arches. The global icon of Hyderabad.', rating: 4.4, icon: '🕌', bestTime: 'Oct–Mar', entryFee: '₹25 (Indian)', timing: '9:30 AM–5:30 PM', bearing: 60, pitch: 55 },
  { id: 'golconda-fort', name: 'Golconda Fort', lat: 17.3833, lng: 78.4011, category: 'fort', state: 'Telangana', city: 'Hyderabad', description: 'A massive medieval fort famous for its acoustic system and diamond trade history.', rating: 4.4, icon: '🏰', bestTime: 'Oct–Mar', entryFee: '₹25 (Indian)', timing: '8 AM–5:30 PM', bearing: 30, pitch: 55 },
  { id: 'tirupati', name: 'Tirupati Balaji Temple', lat: 13.6820, lng: 79.3510, category: 'temple', state: 'Andhra Pradesh', city: 'Tirupati', description: 'One of the richest and most visited temples in the world, dedicated to Lord Venkateswara.', rating: 4.8, icon: '🛕', bestTime: 'Sep–Feb', entryFee: 'Free', timing: '2:30 AM–1:30 AM', bearing: 0, pitch: 40 },
  { id: 'araku-valley', name: 'Araku Valley', lat: 18.3273, lng: 82.8766, category: 'hill-station', state: 'Andhra Pradesh', city: 'Araku', description: 'A scenic hill station in the Eastern Ghats famous for coffee, tribal culture, and Borra Caves.', rating: 4.3, icon: '☕', bestTime: 'Sep–Feb', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 20, pitch: 35 },

  // ===== HIMACHAL PRADESH =====
  { id: 'manali', name: 'Manali', lat: 32.2432, lng: 77.1892, category: 'hill-station', state: 'Himachal Pradesh', city: 'Manali', description: 'A popular hill station in the Kullu Valley. Gateway to adventure sports, snow-capped peaks, and Solang Valley.', rating: 4.5, icon: '🏔️', bestTime: 'Oct–Jun', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 40 },
  { id: 'shimla', name: 'Shimla', lat: 31.1048, lng: 77.1734, category: 'hill-station', state: 'Himachal Pradesh', city: 'Shimla', description: 'The former summer capital of British India. Famous for the Ridge, Mall Road, and toy train to Kalka.', rating: 4.4, icon: '🚂', bestTime: 'Mar–Jun', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 10, pitch: 35 },
  { id: 'dharamshala', name: 'Dharamshala', lat: 32.2190, lng: 76.3234, category: 'hill-station', state: 'Himachal Pradesh', city: 'Dharamshala', description: 'Home to the Dalai Lama and the Tibetan government-in-exile. A spiritual hub with stunning mountain views.', rating: 4.5, icon: '🏔️', bestTime: 'Mar–Jun', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 15, pitch: 40 },

  // ===== UTTARAKHAND =====
  { id: 'nainital', name: 'Nainital', lat: 29.3803, lng: 79.4636, category: 'hill-station', state: 'Uttarakhand', city: 'Nainital', description: 'A charming hill station centered around the emerald Naini Lake. Known for boating and mountain views.', rating: 4.4, icon: '🏞️', bestTime: 'Mar–Jun', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 35 },
  { id: 'rishikesh', name: 'Rishikesh', lat: 30.0869, lng: 78.2676, category: 'temple', state: 'Uttarakhand', city: 'Rishikesh', description: 'The "Yoga Capital of the World" on the banks of the Ganges. Famous for rafting, ashrams, and the Beatles Ashram.', rating: 4.6, icon: '🧘', bestTime: 'Sep–Jun', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 35 },
  { id: 'kedarnath', name: 'Kedarnath Temple', lat: 30.7890, lng: 79.0671, category: 'temple', state: 'Uttarakhand', city: 'Kedarnath', description: 'One of the twelve Jyotirlingas and a Char Dham pilgrimage site. Set amidst the majestic Himalayas.', rating: 4.8, icon: '🛕', bestTime: 'May–Oct', entryFee: 'Free', timing: '4 AM–3 PM, 5–9 PM', bearing: 0, pitch: 50 },

  // ===== JAMMU & KASHMIR / LADAKH =====
  { id: 'dal-lake', name: 'Dal Lake', lat: 34.1170, lng: 74.8659, category: 'lake', state: 'Jammu & Kashmir', city: 'Srinagar', description: 'The "Jewel in the crown of Kashmir". Famous for houseboats, shikara rides, and floating gardens.', rating: 4.6, icon: '🚣', bestTime: 'Apr–Oct', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 30 },
  { id: 'pangong-lake', name: 'Pangong Lake', lat: 33.7480, lng: 78.6140, category: 'lake', state: 'Ladakh', city: 'Leh', description: 'A stunning high-altitude lake (4,350m) that changes color. Famous from the movie "3 Idiots".', rating: 4.8, icon: '🏞️', bestTime: 'Jun–Sep', entryFee: '₹400+ (permit)', timing: 'Open 24 hrs', bearing: 0, pitch: 25 },
  { id: 'leh-palace', name: 'Leh Palace', lat: 34.1642, lng: 77.5848, category: 'palace', state: 'Ladakh', city: 'Leh', description: 'A 17th-century royal palace built by King Sengge Namgyal. Offers panoramic views of Leh town.', rating: 4.4, icon: '🏰', bestTime: 'Jun–Sep', entryFee: '₹100 (Indian)', timing: '7 AM–4 PM', bearing: 0, pitch: 45 },

  // ===== PUNJAB =====
  { id: 'golden-temple', name: 'Golden Temple', lat: 31.6200, lng: 74.8765, category: 'temple', state: 'Punjab', city: 'Amritsar', description: 'The holiest gurdwara of Sikhism. Famous for its golden dome and langar (free community kitchen).', rating: 4.9, icon: '🛕', image: '/images/golden-temple.jpg', bestTime: 'Oct–Mar', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 50 },
  { id: 'wagah-border', name: 'Wagah Border', lat: 31.6050, lng: 74.5732, category: 'monument', state: 'Punjab', city: 'Amritsar', description: 'The India-Pakistan border famous for the daily Beating Retreat ceremony. A patriotic spectacle.', rating: 4.5, icon: '🇮🇳', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '4:15 PM (Winter)', bearing: 270, pitch: 20 },

  // ===== ASSAM / NORTHEAST =====
  { id: 'kaziranga', name: 'Kaziranga National Park', lat: 26.5775, lng: 93.1711, category: 'wildlife', state: 'Assam', city: 'Kaziranga', description: 'Home to two-thirds of the world\'s one-horned rhinoceroses. UNESCO World Heritage Site.', rating: 4.7, icon: '🦏', bestTime: 'Nov–Apr', entryFee: '₹100+ (Indian)', timing: '7 AM–4 PM', bearing: 0, pitch: 30 },
  { id: 'living-root-bridge', name: 'Living Root Bridges', lat: 25.2500, lng: 91.7500, category: 'garden', state: 'Meghalaya', city: 'Cherrapunji', description: 'Natural bridges made from living tree roots by the Khasi tribe. A unique bioengineering marvel.', rating: 4.6, icon: '🌿', bestTime: 'Oct–Apr', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 30 },
  { id: 'kamakhya-temple', name: 'Kamakhya Temple', lat: 26.1676, lng: 91.7055, category: 'temple', state: 'Assam', city: 'Guwahati', description: 'One of the oldest and most revered Shakti Peethas. A major Hindu pilgrimage site in Northeast India.', rating: 4.5, icon: '🛕', bestTime: 'Oct–Apr', entryFee: 'Free', timing: '5:30 AM–1 PM, 2:30–5:30 PM', bearing: 0, pitch: 40 },

  // ===== BIHAR =====
  { id: 'mahabodhi-temple', name: 'Mahabodhi Temple', lat: 24.6959, lng: 84.9912, category: 'temple', state: 'Bihar', city: 'Bodh Gaya', description: 'Where Gautama Buddha attained enlightenment. One of the most sacred Buddhist sites in the world.', rating: 4.7, icon: '🛕', bestTime: 'Oct–Mar', entryFee: 'Free', timing: '5 AM–9 PM', bearing: 0, pitch: 45 },
  { id: 'nalanda', name: 'Nalanda University Ruins', lat: 25.1373, lng: 85.4427, category: 'monument', state: 'Bihar', city: 'Nalanda', description: 'Ruins of the ancient world\'s first residential university. A UNESCO World Heritage Site.', rating: 4.4, icon: '📚', bestTime: 'Oct–Mar', entryFee: '₹40 (Indian)', timing: '9 AM–5 PM', bearing: 0, pitch: 35 },

  // ===== ANDAMAN =====
  { id: 'radhanagar-beach', name: 'Radhanagar Beach', lat: 12.0167, lng: 92.9583, category: 'beach', state: 'Andaman & Nicobar', city: 'Havelock Island', description: 'Rated as one of the best beaches in Asia. Crystal clear waters and pristine white sand.', rating: 4.8, icon: '🏖️', bestTime: 'Oct–May', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 180, pitch: 20 },
  { id: 'cellular-jail', name: 'Cellular Jail', lat: 11.6711, lng: 92.7419, category: 'monument', state: 'Andaman & Nicobar', city: 'Port Blair', description: 'A colonial prison used by the British to exile political prisoners. Now a national memorial.', rating: 4.5, icon: '⛓️', bestTime: 'Oct–May', entryFee: '₹30 (Indian)', timing: '9 AM–5 PM', bearing: 0, pitch: 35 },

  // ===== CHHATTISGARH =====
  { id: 'chitrakote-falls', name: 'Chitrakote Falls', lat: 19.1155, lng: 81.8377, category: 'waterfall', state: 'Chhattisgarh', city: 'Jagdalpur', description: 'The "Niagara of India" — the widest waterfall in India on the Indravati River.', rating: 4.4, icon: '💧', bestTime: 'Jul–Oct', entryFee: 'Free', timing: 'Open 24 hrs', bearing: 0, pitch: 30 },
];

// Nearby famous places around each major tourist spot
export interface NearbyPlace {
  name: string;
  lat: number;
  lng: number;
  type: string;
  distance: string;
}

export const NEARBY_PLACES: Record<string, NearbyPlace[]> = {
  'taj-mahal': [
    { name: 'Mehtab Bagh', lat: 27.1797, lng: 78.0478, type: 'Garden', distance: '1.2 km' },
    { name: 'Agra Fort', lat: 27.1794, lng: 78.0211, type: 'Fort', distance: '2.5 km' },
    { name: 'Fatehpur Sikri', lat: 27.0946, lng: 77.6680, type: 'Monument', distance: '40 km' },
    { name: 'Sikandra (Akbar\'s Tomb)', lat: 27.2170, lng: 77.9553, type: 'Monument', distance: '12 km' },
    { name: 'Itmad-ud-Daulah', lat: 27.1922, lng: 78.0356, type: 'Monument', distance: '4 km' },
  ],
  'red-fort': [
    { name: 'Jama Masjid', lat: 28.6507, lng: 77.2334, type: 'Mosque', distance: '1 km' },
    { name: 'Chandni Chowk', lat: 28.6505, lng: 77.2303, type: 'Market', distance: '0.5 km' },
    { name: 'Raj Ghat', lat: 28.6406, lng: 77.2495, type: 'Memorial', distance: '2 km' },
    { name: 'Gurudwara Sis Ganj Sahib', lat: 28.6526, lng: 77.2290, type: 'Gurudwara', distance: '1.5 km' },
    { name: 'Daryaganj Book Market', lat: 28.6430, lng: 77.2380, type: 'Market', distance: '1.5 km' },
  ],
  'gateway-india': [
    { name: 'Taj Mahal Palace Hotel', lat: 18.9217, lng: 72.8332, type: 'Heritage Hotel', distance: '0.2 km' },
    { name: 'Colaba Causeway', lat: 18.9180, lng: 72.8300, type: 'Market', distance: '0.8 km' },
    { name: 'Chhatrapati Shivaji Terminus', lat: 18.9398, lng: 72.8354, type: 'Monument', distance: '2 km' },
    { name: 'Elephanta Caves', lat: 18.9633, lng: 72.9313, type: 'Caves', distance: '11 km (ferry)' },
    { name: 'Marine Drive', lat: 18.9430, lng: 72.8235, type: 'Promenade', distance: '3 km' },
  ],
  'hawa-mahal': [
    { name: 'Jantar Mantar', lat: 26.9248, lng: 75.8249, type: 'Observatory', distance: '0.7 km' },
    { name: 'City Palace', lat: 26.9258, lng: 75.8235, type: 'Palace', distance: '0.5 km' },
    { name: 'Albert Hall Museum', lat: 26.9070, lng: 75.8160, type: 'Museum', distance: '2.5 km' },
    { name: 'Nahargarh Fort', lat: 26.9381, lng: 75.8089, type: 'Fort', distance: '6 km' },
    { name: 'Bapu Bazaar', lat: 26.9170, lng: 75.8190, type: 'Market', distance: '1.5 km' },
  ],
  'golden-temple': [
    { name: 'Jallianwala Bagh', lat: 31.6197, lng: 74.8778, type: 'Memorial', distance: '0.3 km' },
    { name: 'Durgiana Temple', lat: 31.6260, lng: 74.8690, type: 'Temple', distance: '1.5 km' },
    { name: 'Wagah Border', lat: 31.6050, lng: 74.5732, type: 'Border', distance: '32 km' },
    { name: 'Partition Museum', lat: 31.6320, lng: 74.8700, type: 'Museum', distance: '1 km' },
    { name: 'Gobindgarh Fort', lat: 31.6340, lng: 74.8650, type: 'Fort', distance: '2 km' },
  ],
  'varanasi-ghats': [
    { name: 'Kashi Vishwanath Temple', lat: 25.3107, lng: 83.0105, type: 'Temple', distance: '0.5 km' },
    { name: 'Sarnath', lat: 25.3750, lng: 83.0250, type: 'Buddhist Site', distance: '10 km' },
    { name: 'Dashashwamedh Ghat', lat: 25.3040, lng: 83.0100, type: 'Ghat', distance: '0.2 km' },
    { name: 'Assi Ghat', lat: 25.2870, lng: 83.0130, type: 'Ghat', distance: '2 km' },
    { name: 'Bharat Mata Temple', lat: 25.3200, lng: 82.9950, type: 'Temple', distance: '3 km' },
  ],
  'manali': [
    { name: 'Solang Valley', lat: 32.3167, lng: 77.1667, type: 'Valley', distance: '14 km' },
    { name: 'Rohtang Pass', lat: 32.3720, lng: 77.2500, type: 'Mountain Pass', distance: '51 km' },
    { name: 'Hadimba Temple', lat: 32.2400, lng: 77.1860, type: 'Temple', distance: '1 km' },
    { name: 'Old Manali', lat: 32.2500, lng: 77.1800, type: 'Village', distance: '3 km' },
    { name: 'Vashisht Hot Springs', lat: 32.2350, lng: 77.1750, type: 'Hot Spring', distance: '4 km' },
  ],
  'alleppey-backwaters': [
    { name: 'Marari Beach', lat: 9.5300, lng: 76.3100, type: 'Beach', distance: '12 km' },
    { name: 'Pathiramanal Island', lat: 9.5200, lng: 76.3700, type: 'Island', distance: '15 km' },
    { name: 'Krishnapuram Palace', lat: 9.3800, lng: 76.4800, type: 'Palace', distance: '25 km' },
    { name: 'Kuttanad', lat: 9.4500, lng: 76.4200, type: 'Backwater Region', distance: '10 km' },
    { name: 'Ambalappuzha Temple', lat: 9.4500, lng: 76.3500, type: 'Temple', distance: '8 km' },
  ],
  'mysore-palace': [
    { name: 'Chamundi Hill', lat: 12.2700, lng: 76.6700, type: 'Hill/Temple', distance: '5 km' },
    { name: 'Brindavan Gardens', lat: 12.4200, lng: 76.5700, type: 'Garden', distance: '19 km' },
    { name: 'St. Philomena\'s Church', lat: 12.3100, lng: 76.6500, type: 'Church', distance: '2 km' },
    { name: 'Mysore Zoo', lat: 12.3000, lng: 76.6600, type: 'Zoo', distance: '1 km' },
    { name: 'Jaganmohan Palace', lat: 12.3030, lng: 76.6500, type: 'Palace', distance: '0.5 km' },
  ],
  'charminar': [
    { name: 'Golconda Fort', lat: 17.3833, lng: 78.4011, type: 'Fort', distance: '11 km' },
    { name: 'Laad Bazaar', lat: 17.3610, lng: 78.4730, type: 'Market', distance: '0.2 km' },
    { name: 'Mecca Masjid', lat: 17.3600, lng: 78.4720, type: 'Mosque', distance: '0.3 km' },
    { name: 'Salar Jung Museum', lat: 17.3710, lng: 78.4800, type: 'Museum', distance: '1.5 km' },
    { name: 'Hussain Sagar Lake', lat: 17.4230, lng: 78.4720, type: 'Lake', distance: '7 km' },
  ],
  'hampi': [
    { name: 'Virupaksha Temple', lat: 15.3355, lng: 76.4590, type: 'Temple', distance: '0.5 km' },
    { name: 'Vittala Temple', lat: 15.3420, lng: 76.4680, type: 'Temple', distance: '2 km' },
    { name: 'Lotus Mahal', lat: 15.3280, lng: 76.4650, type: 'Palace', distance: '1.5 km' },
    { name: 'Elephant Stables', lat: 15.3300, lng: 76.4630, type: 'Monument', distance: '1 km' },
    { name: 'Tungabhadra River', lat: 15.3400, lng: 76.4500, type: 'River', distance: '1 km' },
  ],
  'statue-of-unity': [
    { name: 'Valley of Flowers', lat: 21.8400, lng: 73.7200, type: 'Garden', distance: '0.5 km' },
    { name: 'Sardar Sarovar Dam', lat: 21.8450, lng: 73.7400, type: 'Dam', distance: '3 km' },
    { name: 'Zarwani Waterfall', lat: 21.7800, lng: 73.6800, type: 'Waterfall', distance: '15 km' },
    { name: 'Shoolpaneshwar Wildlife Sanctuary', lat: 21.7500, lng: 73.6500, type: 'Wildlife', distance: '20 km' },
  ],
  'dal-lake': [
    { name: 'Mughal Gardens (Shalimar)', lat: 34.1300, lng: 74.8900, type: 'Garden', distance: '8 km' },
    { name: 'Nishat Bagh', lat: 34.1200, lng: 74.8800, type: 'Garden', distance: '5 km' },
    { name: 'Shankaracharya Temple', lat: 34.1000, lng: 74.8500, type: 'Temple', distance: '3 km' },
    { name: 'Hazratbal Shrine', lat: 34.1400, lng: 74.8400, type: 'Shrine', distance: '4 km' },
    { name: 'Pari Mahal', lat: 34.1100, lng: 74.8700, type: 'Garden', distance: '6 km' },
  ],
  'konark-temple': [
    { name: 'Puri Beach', lat: 19.8000, lng: 85.8300, type: 'Beach', distance: '35 km' },
    { name: 'Jagannath Temple Puri', lat: 19.8045, lng: 85.8224, type: 'Temple', distance: '35 km' },
    { name: 'Chandrabhaga Beach', lat: 19.8800, lng: 86.1100, type: 'Beach', distance: '3 km' },
    { name: 'Ramachandi Temple', lat: 19.8700, lng: 86.0700, type: 'Temple', distance: '5 km' },
  ],
  'baga-beach': [
    { name: 'Calangute Beach', lat: 15.5450, lng: 73.7550, type: 'Beach', distance: '2 km' },
    { name: 'Anjuna Beach', lat: 15.5700, lng: 73.7400, type: 'Beach', distance: '4 km' },
    { name: 'Fort Aguada', lat: 15.4900, lng: 73.7700, type: 'Fort', distance: '8 km' },
    { name: 'Chapora Fort', lat: 15.6000, lng: 73.7300, type: 'Fort', distance: '6 km' },
    { name: 'Saturday Night Market (Arpora)', lat: 15.5800, lng: 73.7500, type: 'Market', distance: '3 km' },
  ],
};
