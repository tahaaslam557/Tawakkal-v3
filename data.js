"use strict";

// Everything the shop sells. Change names, prices and photos here; every page and the bag read this list.
// type "product" is priced per kg. type "deal" is a fixed price per bundle.
// Photo sizes are listed in IMAGES.md.
const CATALOGUE = [
  { type: "product", id: "paplet", category: "fish", name: "Silver Paplet", englishName: "Silver pomfret", label: "WHOLE FISH", description: "Silver pomfret", price: 2200, image: "assets/products/paplet.jpg", alt: "Whole silver pomfret on ice" },
  { type: "product", id: "surmai", category: "fish", name: "Surmai Steaks", englishName: "Kingfish steaks", label: "FISH STEAKS", description: "Kingfish steaks", price: 1650, image: "assets/products/surmai.jpg", alt: "Raw kingfish steaks on ice" },
  { type: "product", id: "snapper", category: "fish", name: "Red Snapper", label: "WHOLE FISH", description: "Whole red snapper", price: 1900, image: "assets/products/snapper.jpg", alt: "Whole red snapper" },
  { type: "product", id: "rohu", category: "fish", name: "Rohu", englishName: "Freshwater carp", label: "WHOLE FISH", description: "Whole freshwater carp", price: 980, image: "assets/products/rohu.jpg", alt: "Whole freshwater carp" },
  { type: "product", id: "prawns", category: "prawns", name: "Tiger Prawns", label: "PRAWNS", description: "Large, shell-on prawns", price: 1850, image: "assets/products/prawns.jpg", alt: "Raw tiger prawns on ice" },
  { type: "product", id: "white-prawns", category: "prawns", name: "White Prawns", label: "PRAWNS", description: "Medium shell-on prawns", price: 1450, image: "assets/products/white-prawns.jpg", alt: "Medium shell-on prawns" },
  { type: "product", id: "peeled-prawns", category: "prawns", name: "Peeled Prawns", label: "PRAWNS", description: "Raw prawns with shells removed", price: 2100, image: "assets/products/peeled-prawns.jpg", alt: "Raw prawns with shells removed" },
  { type: "product", id: "king-prawns", category: "prawns", name: "King Prawns", label: "PRAWNS", description: "Extra-large shell-on prawns", price: 2450, image: "assets/products/king-prawns.jpg", alt: "Extra-large shell-on prawns" },
  { type: "product", id: "squid", category: "other", name: "Whole Squid", label: "SQUID", description: "Whole squid with tentacles", price: 1250, image: "assets/products/squid.jpg", alt: "Whole raw squid on ice" },
  { type: "product", id: "crab", category: "other", name: "Blue Crab", label: "CRAB", description: "Whole blue swimming crab", price: 1390, image: "assets/products/crab.jpg", alt: "Whole blue swimming crab" },
  { type: "product", id: "lobster", category: "other", name: "Spiny Lobster", label: "LOBSTER", description: "Whole spiny lobster", price: 3500, image: "assets/products/lobster.jpg", alt: "Whole spiny lobster" },
  { type: "product", id: "octopus", category: "other", name: "Octopus Tentacles", label: "OCTOPUS", description: "Raw octopus tentacles", price: 1850, image: "assets/products/octopus.jpg", alt: "Raw octopus tentacles" },
  {
    type: "deal", id: "deal-1", number: 1, title: "Royal Pomfret Feast", bundle: "Complete 3 kg bundle", price: 5300, priceTag: "Net Price",
    image: "assets/deals/deal-1.jpg", alt: "Silver pomfret and prawns on ice",
    audience: "Perfect for a weekend fish fry for 4–6 people, with whole pomfret as the centrepiece.",
    items: [
      { quantity: "1 kg", name: "Pomfret", note: "fresh silver pomfret", image: "assets/products/paplet.jpg" },
      { quantity: "1 kg", name: "Prawns", note: "cleaned & hygienic", image: "assets/products/prawns.jpg" },
      { quantity: "1 kg", name: "Boneless Finger", note: "ready to fry/grill", image: "assets/deals/boneless-finger.jpg" },
    ],
  },
  {
    type: "deal", id: "deal-2", number: 2, title: "Surmai & Prawn Classic", bundle: "Complete 3 kg bundle", price: 5000, featured: true,
    image: "assets/deals/deal-2.jpg", alt: "Surmai steaks and prawns on ice",
    audience: "A family favourite: surmai for the grill, prawns for karahi and boneless finger for the kids.",
    items: [
      { quantity: "1 kg", name: "Prawns", note: "restaurant-grade selection", image: "assets/products/prawns.jpg" },
      { quantity: "1 kg", name: "Surmai", note: "kingfish steaks/slices", image: "assets/products/surmai.jpg" },
      { quantity: "1 kg", name: "Boneless Finger", note: "kids & family favourite", image: "assets/deals/boneless-finger.jpg" },
    ],
  },
  {
    type: "deal", id: "deal-3", number: 3, title: "Double Prawns & Finger", bundle: "Complete 3 kg bundle", price: 4400, oldPrice: 4499, priceTag: "Special Offer", badge: "Best Value Saver",
    image: "assets/deals/deal-3.jpg", alt: "Prawns on ice",
    audience: "For prawn lovers: a double portion for karahi or biryani, plus finger fish for snacks.",
    items: [
      { quantity: "1 kg", name: "Boneless Finger", note: "skinless, zero-bone strips", image: "assets/deals/boneless-finger.jpg" },
      { quantity: "2 kg", name: "Prawns", note: "double portion", image: "assets/products/prawns.jpg" },
    ],
  },
];
