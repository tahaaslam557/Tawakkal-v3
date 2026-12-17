# Tawakkal website: image list

Every photo on the site is listed below. Real client photos are in place except where a row says **TODO: real photo needed**.

**To swap a photo:** save the new one as a `.jpg` with exactly the same file name (lowercase) and put it in the same folder, replacing the old file. No code changes are needed.

**Any size works.** Photos are cropped from the centre to fit their space, so keep the subject near the middle. The sizes below give the sharpest result. Please keep each file under about 400 KB.

## Hero (top of the homepage)

| File | Where it appears | Recommended size | Ratio |
| --- | --- | --- | --- |
| `assets/hero/hero.jpg` | Homepage hero, tablet and desktop | 1920 × 1080 | 16:9 |
| `assets/hero/hero-mobile.jpg` | Homepage hero, phones | 1080 × 1350 | 4:5 |

The hero also plays a background video, `hero.mp4` (project root), which **covers the hero photo once it starts**. To make a new hero photo stay visible, replace or remove the video too. On very wide screens the hero height is capped, so a little of the top and bottom is cropped.

## Categories

| File | Where it appears | Recommended size | Ratio |
| --- | --- | --- | --- |
| `assets/categories/fish.jpg` | "Fish" tile, Home and Shop | 1200 × 900 | 4:3 |
| `assets/categories/prawns.jpg` | "Prawns" tile, Home and Shop | 1200 × 900 | 4:3 |
| `assets/categories/other-seafood.jpg` | "Other seafood" tile, Home and Shop | 1200 × 900 | 4:3 |

## Products

Each photo appears on the product card (Home and Shop) and in the bag. Products without a gallery also use it on their product page. Some also appear under "Hot Selling" or "Best Sellers".

| File | Product | Recommended size | Ratio |
| --- | --- | --- | --- |
| `assets/products/paplet.jpg` | Silver Paplet | 1200 × 1200 | 1:1 |
| `assets/products/surmai.jpg` | Surmai Steaks (**TODO: real photo needed**) | 1200 × 1200 | 1:1 |
| `assets/products/snapper.jpg` | Red Snapper (**TODO: real photo needed**) | 1200 × 1200 | 1:1 |
| `assets/products/rohu.jpg` | Rohu (**TODO: real photo needed**) | 1200 × 1200 | 1:1 |
| `assets/products/sole-fillets.jpg` | Sole Fillets, and "Boneless Finger" in the deals | 1200 × 1200 | 1:1 |
| `assets/products/tiger-prawns.jpg` | Tiger Prawns | 1200 × 1200 | 1:1 |
| `assets/products/white-prawns.jpg` | White Prawns | 1200 × 1200 | 1:1 |
| `assets/products/peeled-prawns.jpg` | Peeled Prawns (**TODO: real photo needed**) | 1200 × 1200 | 1:1 |
| `assets/products/king-prawns.jpg` | King Prawns | 1200 × 1200 | 1:1 |
| `assets/products/squid.jpg` | Whole Squid (**TODO: real photo needed**) | 1200 × 1200 | 1:1 |
| `assets/products/crab.jpg` | Blue Crab (**TODO: real photo needed**) | 1200 × 1200 | 1:1 |
| `assets/products/spiny-lobster.jpg` | Spiny Lobster | 1200 × 1200 | 1:1 |
| `assets/products/octopus.jpg` | Octopus Tentacles (**TODO: real photo needed**) | 1200 × 1200 | 1:1 |

## Product galleries

Extra photos for the product pages are in `assets/gallery/<product>/01.jpg`, `02.jpg` and so on (1600px on the long edge, any ratio; they are never cropped on the main view). MEDIA.md lists them. To add one, save it with the next number and raise that product's photo count in `data.js`.

`assets/extra/` holds spare client photos that are not used on the site.

## Combo deals

The deal photo appears on the deal card (Home and Combo Deals), on the deal's product page and in the bag.

| File | Deal | Recommended size | Ratio |
| --- | --- | --- | --- |
| `assets/deals/deal-1-royal-pomfret.jpg` | Deal No. 1, Royal Pomfret Feast | 1200 × 900 | 4:3 |
| `assets/deals/deal-2-surmai-prawn.jpg` | Deal No. 2, Surmai & Prawn Classic | 1200 × 900 | 4:3 |
| `assets/deals/deal-3-prawns-finger.jpg` | Deal No. 3, Double Prawns & Finger | 1200 × 900 | 4:3 |

The small pictures on the deal cards reuse the Silver Paplet, Surmai Steaks, Tiger Prawns and Sole Fillets product photos.

## About and shop photos

| File | Where it appears | Recommended size | Ratio |
| --- | --- | --- | --- |
| `assets/about/fresh-catch.jpg` | "Why Tawakkal" section, Home | 1200 × 900 | 4:3 |
| `assets/about/counter.jpg` | "Made for Pakistani kitchens", Home and About Us | 1600 × 900 | 16:9 |

## Recipes

`assets/recipes/` is reserved. The recipe cards ("What are you cooking?") are text only, so no recipe photos are shown at present. **TODO: real photo needed** if recipe pictures are added.

## Logo

`assets/Logo.jpeg` is the brand logo and is not part of the photo swap.
