export const SITE = {
  name: "The SILA'S Agrotourism",
  url: "https://www.thesilasagrotourism.com",
  address: "Banjar Batusesa, Desa Candikuning, Kec. Baturiti, Kab. Tabanan, Bali 82191",
  maps: "https://maps.app.goo.gl/Fp55BxLpaL3C8E729",
  whatsapp: [
    { label: "+62 857 3710 3000", id: "6285737103000" },
    { label: "+62 857 3710 4000", id: "6285737104000" },
    { label: "+62 857 3710 5000", id: "6285737105000" },
  ],
  social: [
    { label: "Instagram", href: "https://www.instagram.com/the_silas_agrotourism/" },
    { label: "Facebook", href: "https://www.facebook.com/thesilasagrotourism/" },
    { label: "TikTok", href: "https://www.tiktok.com/@the_silas.bedugul" },
    { label: "YouTube", href: "https://www.youtube.com/@thesilasbali" },
    { label: "Tripadvisor", href: "https://www.tripadvisor.com/Attraction_Review-g608496-d9859012-Reviews-The_Sila_s_Agrotourism-Tabanan_Bali.html" },
  ],
};

export const NAV = [
  { id: "park", label: "The Park" },
  { id: "rides", label: "Rides" },
  { id: "learn", label: "Learn" },
  { id: "stable", label: "Stable" },
  { id: "stay", label: "Stay" },
  { id: "groups", label: "Groups" },
  { id: "dining", label: "Dining" },
];

export type Ride = { name: string; price: string; text: string; img: string; alt: string; roof: string };

/* Prices and facts come from the park's own rides page. */
export const RIDES: Ride[] = [
  { name: "Ferris Wheel", price: "Rp15.000", text: "Forest views from 30 metres up.", img: "ride-wheel", alt: "The SILA'S Ferris wheel against a cloudy sky", roof: "#2f8f86" },
  { name: "Flying Fox", price: "Rp65.000", text: "A 150 metre line. Two runs each.", img: "ride-fox", alt: "Guest harnessed on the flying fox platform beside a crew member", roof: "#c95500" },
  { name: "ATV", price: "Rp120.000", text: "15 minutes, two riders.", img: "ride-atv", alt: "Three red ATVs on a misty garden path", roof: "#662a23" },
  { name: "Paintball", price: "from Rp125.000", text: "40 pellets each, from four players.", img: "ride-paintball", alt: "Four paintball players in camouflage on the field", roof: "#475d1e" },
  { name: "Archery", price: "Rp30.000", text: "Ten arrows, one target.", img: "ride-archery", alt: "Guest drawing a bow toward a target on the lawn", roof: "#fadb58" },
  { name: "Bumper Cars", price: "Rp15.000", text: "Per car, with room for two.", img: "ride-bumper", alt: "Guests driving blue bumper cars in the garden", roof: "#3f7fb5" },
  { name: "Kora Kora", price: "Ask for price", text: "The ship that swings over the valley.", img: "ride-kora", alt: "The wooden Kora Kora swinging ship above the valley", roof: "#c95500" },
  { name: "Garden Train", price: "Ask for price", text: "A slow loop of the gardens.", img: "ride-train", alt: "Guests in blue and green garden train carriages", roof: "#475d1e" },
  { name: "Carousel", price: "Ask for price", text: "The golden merry-go-round.", img: "ride-carousel", alt: "Guest laughing on a painted carousel horse", roof: "#fadb58" },
  { name: "Fishing", price: "Rp10.000", text: "Rod hire. Catch priced by the kilo.", img: "ride-fishing", alt: "Guest fishing beside the green pond", roof: "#2f8f86" },
];

export const LESSONS = [
  { name: "Botanical Journey", price: "Rp60.000 per person", text: "Meet the crops, then feed the animals.", img: "botanical", alt: "School children in orange shirts touring the hydroponic greenhouse", pos: "50% 60%" },
  { name: "Animal Feeding", price: "Rp25.000 per bucket", text: "Greens for some very friendly deer.", img: "feeding", alt: "Guest crouching to hand-feed a deer", pos: "50% 55%" },
  { name: "Fruit & Veg Picking", price: "Market price", text: "Take home what you pick.", img: "picking", alt: "Couple tasting strawberries in a misty field", pos: "50% 40%" },
  { name: "Cooking Class", price: "Rp120.000 per person", text: "Aprons on, cook together.", img: "strawberry", alt: "Fresh strawberries from the park's hydroponic house", pos: "50% 60%" },
];

export const STABLE = [
  { name: "Pony ride", detail: "15 minutes", price: "Rp70.000" },
  { name: "Photoshoot", detail: "60 minutes", price: "Rp600.000" },
  { name: "Riding lesson", detail: "60 minutes", price: "Rp700.000" },
  { name: "Forest and farm trail", detail: "60 minutes", price: "Rp1.000.000" },
  { name: "Endurance trail", detail: "4 hours", price: "Rp3.000.000" },
];

export const INTERESTS = ["A day at the park", "Rides", "Education programme", "The SILA'S Stable", "Hobbiton House", "The SILA'S Camp", "Team building", "Meeting room", "Dining"];
