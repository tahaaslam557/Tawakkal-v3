"use strict";

// Everything the shop sells. Change names, prices and photos here; every page and the bag read this list.
// type "product" is priced per kg. type "deal" is a fixed price per bundle.
// "highlight" (optional) is an extra tick on the product page. "oldPrice" (optional) shows the old price and the saving there.
// "gallery" is the list of photos on the product page. Without one, the page shows the card photo.
// Photo sizes are listed in IMAGES.md and galleries in MEDIA.md.
function photos(slug, count, alt) {
  return Array.from({ length: count }, (_, index) => ({
    src: `assets/gallery/${slug}/${String(index + 1).padStart(2, "0")}.jpg`,
    alt: `${alt}, photo ${index + 1} of ${count}`,
  }));
}

// Old ids that may still be in a saved bag or a shared link.
const RENAMED_IDS = { prawns: "tiger-prawns", lobster: "spiny-lobster" };

const CATALOGUE = [
  { type: "product", id: "paplet", category: "fish", name: "Silver Paplet", localName: "Paplet", englishName: "Silver pomfret", label: "WHOLE FISH", description: "Silver pomfret", price: 2200, image: "assets/products/paplet.jpg", alt: "Two whole silver pomfret", gallery: photos("paplet", 7, "Fresh Silver Paplet") },
  { type: "product", id: "surmai", category: "fish", name: "Surmai Steaks", localName: "Surmai", englishName: "Kingfish steaks", label: "FISH STEAKS", description: "Kingfish steaks", price: 1650, image: "assets/products/surmai.jpg", alt: "Raw kingfish steaks on ice" },
  { type: "product", id: "snapper", category: "fish", name: "Red Snapper", label: "WHOLE FISH", description: "Whole red snapper", price: 1900, image: "assets/products/snapper.jpg", alt: "Whole red snapper" },
  { type: "product", id: "rohu", category: "fish", name: "Rohu", localName: "Rohu", englishName: "Freshwater carp", label: "WHOLE FISH", description: "Whole freshwater carp", price: 980, image: "assets/products/rohu.jpg", alt: "Whole freshwater carp" },
  // TODO: confirm price and name with the client. Rs. 2,400 is "Sole Fish Fillets" on their older page, which lists "Boneless Finger Cut" at Rs. 1,650.
  { type: "product", id: "sole-fillets", category: "fish", name: "Sole Fillets", englishName: "Boneless finger fish", label: "BONELESS FILLETS", description: "Boneless sole fish fillets", highlight: "Ideal for pan-searing, grilling and baking", price: 2400, image: "assets/products/sole-fillets.jpg", alt: "Five raw sole fillets", gallery: photos("sole-fillets", 13, "Fresh Sole Fillets") },
  { type: "product", id: "tiger-prawns", category: "prawns", name: "Tiger Prawns", localName: "Jheenga", label: "PRAWNS", description: "Large, shell-on prawns", price: 1850, image: "assets/products/tiger-prawns.jpg", alt: "Raw shell-on prawns", gallery: photos("tiger-prawns", 5, "Fresh Tiger Prawns") },
  { type: "product", id: "white-prawns", category: "prawns", name: "White Prawns", localName: "Jheenga", label: "PRAWNS", description: "Medium shell-on prawns", price: 1450, image: "assets/products/white-prawns.jpg", alt: "Medium shell-on prawns", gallery: photos("white-prawns", 3, "Fresh White Prawns") },
  { type: "product", id: "peeled-prawns", category: "prawns", name: "Peeled Prawns", localName: "Jheenga", label: "PRAWNS", description: "Raw prawns with shells removed", price: 2100, image: "assets/products/peeled-prawns.jpg", alt: "Raw prawns with shells removed" },
  { type: "product", id: "king-prawns", category: "prawns", name: "King Prawns", localName: "Jheenga", label: "PRAWNS", description: "Extra-large shell-on prawns", price: 2450, image: "assets/products/king-prawns.jpg", alt: "Extra-large shell-on prawn", gallery: photos("king-prawns", 2, "Fresh King Prawn") },
  { type: "product", id: "squid", category: "other", name: "Whole Squid", label: "SQUID", description: "Whole squid with tentacles", price: 1250, image: "assets/products/squid.jpg", alt: "Whole raw squid on ice" },
  { type: "product", id: "crab", category: "other", name: "Blue Crab", label: "CRAB", description: "Whole blue swimming crab", price: 1390, image: "assets/products/crab.jpg", alt: "Whole blue swimming crab" },
  { type: "product", id: "spiny-lobster", category: "other", name: "Spiny Lobster", label: "LOBSTER", description: "Whole spiny lobster", price: 3500, image: "assets/products/spiny-lobster.jpg", alt: "Whole spiny lobster", gallery: photos("spiny-lobster", 5, "Fresh Spiny Lobster") },
  { type: "product", id: "octopus", category: "other", name: "Octopus Tentacles", label: "OCTOPUS", description: "Raw octopus tentacles", price: 1850, image: "assets/products/octopus.jpg", alt: "Raw octopus tentacles" },
  {
    type: "deal", id: "deal-1", number: 1, title: "Royal Pomfret Feast", bundle: "Complete 3 kg bundle", price: 5300, priceTag: "Net Price",
    image: "assets/deals/deal-1-royal-pomfret.jpg", alt: "Two whole silver pomfret",
    audience: "Perfect for a weekend fish fry for 4–6 people, with whole pomfret as the centrepiece.",
    items: [
      { quantity: "1 kg", name: "Pomfret", note: "fresh silver pomfret", product: "paplet" },
      { quantity: "1 kg", name: "Prawns", note: "cleaned & hygienic", product: "tiger-prawns" },
      { quantity: "1 kg", name: "Boneless Finger", note: "ready to fry/grill", product: "sole-fillets" },
    ],
  },
  {
    type: "deal", id: "deal-2", number: 2, title: "Surmai & Prawn Classic", bundle: "Complete 3 kg bundle", price: 5000, featured: true,
    image: "assets/deals/deal-2-surmai-prawn.jpg", alt: "Fresh shell-on prawns",
    audience: "A family favourite: surmai for the grill, prawns for karahi and boneless finger for the kids.",
    items: [
      { quantity: "1 kg", name: "Prawns", note: "restaurant-grade selection", product: "tiger-prawns" },
      { quantity: "1 kg", name: "Surmai", note: "kingfish steaks/slices", product: "surmai" },
      { quantity: "1 kg", name: "Boneless Finger", note: "kids & family favourite", product: "sole-fillets" },
    ],
  },
  {
    type: "deal", id: "deal-3", number: 3, title: "Double Prawns & Finger", bundle: "Complete 3 kg bundle", price: 4400, oldPrice: 4499, priceTag: "Special Offer", badge: "Best Value Saver",
    image: "assets/deals/deal-3-prawns-finger.jpg", alt: "Boneless fish fillets",
    audience: "For prawn lovers: a double portion for karahi or biryani, plus finger fish for snacks.",
    items: [
      { quantity: "1 kg", name: "Boneless Finger", note: "skinless, zero-bone strips", product: "sole-fillets" },
      { quantity: "2 kg", name: "Prawns", note: "double portion", product: "tiger-prawns" },
    ],
  },
];

// Videos page (videos.html). Each file is assets/videos/<file>.mp4 with <file>-poster.jpg; VIDEOS.md says what each one shows.
// A filter tab only appears when it has videos.
const VIDEO_CATEGORIES = [
  ["fish", "Fish"],
  ["prawns", "Prawns"],
  ["lobster", "Lobster"],
  ["fillets", "Fillets"],
  ["cleaning", "Cleaning & Packing"],
];
const VIDEO_UPLOAD_DATE = "2026-12-17";
const VIDEOS = [
  { file: "paplet-1", category: "fish", product: "paplet", title: "Crate of fresh paplet" },
  { file: "paplet-2", category: "fish", product: "paplet", title: "Basket of Silver Paplet" },
  { file: "paplet-3", category: "fish", product: "paplet", title: "Fresh Silver Paplet" },
  { file: "paplet-4", category: "fish", product: "paplet", title: "Silver Paplet up close" },
  { file: "paplet-5", category: "fish", product: "paplet", title: "Paplet lined up on the table" },
  { file: "paplet-6", category: "fish", product: "paplet", title: "Large paplet" },
  { file: "paplet-7", category: "fish", product: "paplet", title: "Paplet in different sizes" },
  { file: "paplet-8", category: "fish", product: "paplet", title: "Whole Silver Paplet" },
  { file: "paplet-9", category: "fish", product: "paplet", title: "Paplet ready for dispatch" },
  { file: "paplet-10", category: "fish", product: "paplet", title: "Whole paplet close-up" },
  { file: "paplet-11", category: "fish", product: "paplet", title: "Checking a paplet by hand" },
  { file: "paplet-12", category: "fish", product: "paplet", title: "Picking out a large paplet" },
  { file: "paplet-13", category: "fish", product: "paplet", title: "Large paplet in hand" },
  { file: "paplet-14", category: "fish", product: "paplet", title: "Laying out fresh paplet" },
  { file: "paplet-15", category: "fish", product: "paplet", title: "Crates of fresh paplet" },
  { file: "surmai-1", category: "fish", product: "surmai", title: "Whole surmai in three sizes" },
  { file: "surmai-2", category: "fish", product: "surmai", title: "Comparing whole surmai" },
  { file: "surmai-3", category: "fish", product: "surmai", title: "Fresh surmai close-up" },
  { file: "surmai-4", category: "fish", product: "surmai", title: "Whole surmai in hand" },
  { file: "prawns-1", category: "prawns", product: "white-prawns", title: "Fresh prawns on ice" },
  { file: "prawns-2", category: "prawns", product: "white-prawns", title: "Picking prawns from the ice" },
  { file: "prawns-3", category: "prawns", product: "white-prawns", title: "A full tub of prawns" },
  { file: "prawns-4", category: "prawns", product: "white-prawns", title: "Fresh shell-on prawns" },
  { file: "prawns-5", category: "prawns", product: "white-prawns", title: "Prawns up close" },
  { file: "prawns-6", category: "prawns", product: "white-prawns", title: "Shell-on prawns from the tub" },
  { file: "prawns-7", category: "prawns", product: "white-prawns", title: "Showing prawn size by hand" },
  { file: "prawns-8", category: "prawns", product: "white-prawns", title: "Large shell-on prawns" },
  { file: "prawns-9", category: "prawns", product: "white-prawns", title: "Sorting fresh prawns" },
  { file: "prawns-10", category: "prawns", product: "white-prawns", title: "Picking out a large prawn" },
  { file: "prawns-11", category: "prawns", product: "white-prawns", title: "Whole prawn close-up" },
  { file: "prawns-12", category: "prawns", product: "white-prawns", title: "Prawn detail" },
  { file: "prawns-13", category: "prawns", product: "white-prawns", title: "Fresh whole prawns" },
  { file: "tiger-prawns-1", category: "prawns", product: "tiger-prawns", title: "Tiger prawns" },
  { file: "tiger-prawns-2", category: "prawns", product: "tiger-prawns", title: "Three whole tiger prawns" },
  { file: "tiger-prawns-3", category: "prawns", product: "tiger-prawns", title: "Striped tiger prawns" },
  { file: "tiger-prawns-4", category: "prawns", product: "tiger-prawns", title: "Tiger prawns in hand" },
  { file: "fillets-1", category: "fillets", product: "sole-fillets", title: "Sole fillets laid out" },
  { file: "fillets-2", category: "fillets", product: "sole-fillets", title: "Boneless sole fillets in hand" },
  { file: "fillets-3", category: "fillets", product: "sole-fillets", title: "Fresh sole fillets" },
  { file: "fillets-4", category: "fillets", product: "sole-fillets", title: "Sole fillet close-up" },
  { file: "fillets-5", category: "fillets", product: "sole-fillets", title: "Checking sole fillets" },
  { file: "cleaning-1", category: "cleaning", product: "white-prawns", title: "Sorting prawns on ice" },
];
