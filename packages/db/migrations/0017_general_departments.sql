INSERT INTO "vertical" ("id", "name", "description", "declaration", "min_photos", "position") VALUES
	('electronics', 'Electronics', 'Phones, computers, cameras, audio and gaming.', NULL, 1, 100),
	('home-garden', 'Home and garden', 'Furniture, kitchenware, decor, tools and outdoor living.', NULL, 1, 101),
	('collectibles-art', 'Collectibles and art', 'Art, antiques, cards, coins and things worth hunting for.', NULL, 1, 102),
	('books-media', 'Books, movies and music', 'Books, records, films and video games.', NULL, 1, 103),
	('toys-games', 'Toys and games', 'Board games, building sets, figures and models.', NULL, 1, 104),
	('sports-outdoors', 'Sports and outdoors', 'Bikes, camping, fitness and team sports gear.', NULL, 1, 105),
	('jewelry-watches', 'Jewelry and watches', 'Watches, fine jewelry and everyday pieces.', NULL, 1, 106),
	('baby-kids', 'Baby and kids', 'Clothing, gear and nursery items for little ones.', NULL, 1, 107),
	('craft-supplies', 'Craft supplies', 'Fabric, yarn, beads, paper and paint for makers.', NULL, 1, 108),
	('pets', 'Pet supplies', 'Beds, toys, tanks and gear for pets.', NULL, 1, 109),
	('vehicle-parts', 'Vehicle parts', 'Parts and accessories for cars, trucks and motorcycles.', NULL, 1, 110),
	('everything-else', 'Everything else', 'Anything that does not fit another department.', NULL, 1, 111);
--> statement-breakpoint
INSERT INTO "category" ("id", "vertical_id", "parent_id", "name", "position") VALUES
	('electronics/phones-tablets', 'electronics', NULL, 'Phones and tablets', 0),
	('electronics/computers', 'electronics', NULL, 'Computers and laptops', 1),
	('electronics/cameras', 'electronics', NULL, 'Cameras and photo', 2),
	('electronics/audio', 'electronics', NULL, 'Headphones and audio', 3),
	('electronics/tv-video', 'electronics', NULL, 'TVs and video', 4),
	('electronics/consoles', 'electronics', NULL, 'Game consoles', 5),
	('electronics/smart-home', 'electronics', NULL, 'Wearables and smart home', 6),
	('electronics/parts-accessories', 'electronics', NULL, 'Parts and accessories', 7),
	('home-garden/furniture', 'home-garden', NULL, 'Furniture', 0),
	('home-garden/kitchen-dining', 'home-garden', NULL, 'Kitchen and dining', 1),
	('home-garden/decor', 'home-garden', NULL, 'Home decor', 2),
	('home-garden/bedding-bath', 'home-garden', NULL, 'Bedding and bath', 3),
	('home-garden/appliances', 'home-garden', NULL, 'Appliances', 4),
	('home-garden/tools', 'home-garden', NULL, 'Tools and DIY', 5),
	('home-garden/garden', 'home-garden', NULL, 'Garden and outdoor', 6),
	('home-garden/lighting', 'home-garden', NULL, 'Lighting', 7),
	('collectibles-art/art', 'collectibles-art', NULL, 'Art and prints', 0),
	('collectibles-art/antiques', 'collectibles-art', NULL, 'Antiques', 1),
	('collectibles-art/trading-cards', 'collectibles-art', NULL, 'Trading cards', 2),
	('collectibles-art/coins-stamps', 'collectibles-art', NULL, 'Coins and stamps', 3),
	('collectibles-art/comics', 'collectibles-art', NULL, 'Comics', 4),
	('collectibles-art/memorabilia', 'collectibles-art', NULL, 'Memorabilia', 5),
	('collectibles-art/vintage', 'collectibles-art', NULL, 'Vintage finds', 6),
	('books-media/books', 'books-media', NULL, 'Books', 0),
	('books-media/vinyl', 'books-media', NULL, 'Vinyl records', 1),
	('books-media/cds-cassettes', 'books-media', NULL, 'CDs and cassettes', 2),
	('books-media/movies-tv', 'books-media', NULL, 'Movies and TV', 3),
	('books-media/video-games', 'books-media', NULL, 'Video games', 4),
	('books-media/magazines', 'books-media', NULL, 'Magazines and zines', 5),
	('toys-games/board-games', 'toys-games', NULL, 'Board games and puzzles', 0),
	('toys-games/figures-dolls', 'toys-games', NULL, 'Action figures and dolls', 1),
	('toys-games/building-sets', 'toys-games', NULL, 'Building sets', 2),
	('toys-games/models-trains', 'toys-games', NULL, 'Model kits and trains', 3),
	('toys-games/plush', 'toys-games', NULL, 'Plush and soft toys', 4),
	('toys-games/outdoor-play', 'toys-games', NULL, 'Outdoor play', 5),
	('sports-outdoors/cycling', 'sports-outdoors', NULL, 'Cycling', 0),
	('sports-outdoors/camping-hiking', 'sports-outdoors', NULL, 'Camping and hiking', 1),
	('sports-outdoors/fitness', 'sports-outdoors', NULL, 'Fitness and exercise', 2),
	('sports-outdoors/team-sports', 'sports-outdoors', NULL, 'Team sports', 3),
	('sports-outdoors/water-sports', 'sports-outdoors', NULL, 'Water sports', 4),
	('sports-outdoors/winter-sports', 'sports-outdoors', NULL, 'Winter sports', 5),
	('sports-outdoors/golf', 'sports-outdoors', NULL, 'Golf', 6),
	('sports-outdoors/fishing', 'sports-outdoors', NULL, 'Fishing', 7),
	('jewelry-watches/watches', 'jewelry-watches', NULL, 'Watches', 0),
	('jewelry-watches/fine-jewelry', 'jewelry-watches', NULL, 'Fine jewelry', 1),
	('jewelry-watches/fashion-jewelry', 'jewelry-watches', NULL, 'Fashion jewelry', 2),
	('jewelry-watches/stones-beads', 'jewelry-watches', NULL, 'Loose stones and beads', 3),
	('baby-kids/kids-clothing', 'baby-kids', NULL, 'Kids'' clothing', 0),
	('baby-kids/strollers-carriers', 'baby-kids', NULL, 'Strollers and carriers', 1),
	('baby-kids/nursery', 'baby-kids', NULL, 'Nursery', 2),
	('baby-kids/feeding', 'baby-kids', NULL, 'Feeding', 3),
	('baby-kids/baby-gear', 'baby-kids', NULL, 'Baby gear', 4),
	('craft-supplies/fabric-sewing', 'craft-supplies', NULL, 'Fabric and sewing', 0),
	('craft-supplies/yarn-knitting', 'craft-supplies', NULL, 'Yarn and knitting', 1),
	('craft-supplies/jewelry-making', 'craft-supplies', NULL, 'Beads and jewelry making', 2),
	('craft-supplies/paper-stationery', 'craft-supplies', NULL, 'Paper and stationery', 3),
	('craft-supplies/paints-art', 'craft-supplies', NULL, 'Paints and art supplies', 4),
	('pets/dogs', 'pets', NULL, 'Dogs', 0),
	('pets/cats', 'pets', NULL, 'Cats', 1),
	('pets/fish-aquariums', 'pets', NULL, 'Fish and aquariums', 2),
	('pets/small-animals-birds', 'pets', NULL, 'Small animals and birds', 3),
	('vehicle-parts/car-truck', 'vehicle-parts', NULL, 'Car and truck parts', 0),
	('vehicle-parts/motorcycle', 'vehicle-parts', NULL, 'Motorcycle parts and gear', 1),
	('vehicle-parts/wheels-tires', 'vehicle-parts', NULL, 'Wheels and tires', 2),
	('vehicle-parts/car-audio', 'vehicle-parts', NULL, 'Car audio and electronics', 3),
	('everything-else/other', 'everything-else', NULL, 'Other', 0);
--> statement-breakpoint
INSERT INTO "condition_grade" ("vertical_id", "id", "label", "description", "condition", "position") VALUES
	('electronics', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('electronics', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('electronics', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('electronics', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('electronics', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('home-garden', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('home-garden', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('home-garden', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('home-garden', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('home-garden', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('collectibles-art', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('collectibles-art', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('collectibles-art', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('collectibles-art', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('collectibles-art', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('books-media', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('books-media', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('books-media', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('books-media', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('books-media', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('toys-games', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('toys-games', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('toys-games', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('toys-games', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('toys-games', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('sports-outdoors', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('sports-outdoors', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('sports-outdoors', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('sports-outdoors', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('sports-outdoors', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('jewelry-watches', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('jewelry-watches', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('jewelry-watches', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('jewelry-watches', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('jewelry-watches', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('baby-kids', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('baby-kids', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('baby-kids', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('baby-kids', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('baby-kids', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('craft-supplies', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('craft-supplies', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('craft-supplies', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('craft-supplies', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('craft-supplies', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('pets', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('pets', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('pets', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('pets', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('pets', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('vehicle-parts', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('vehicle-parts', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('vehicle-parts', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('vehicle-parts', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('vehicle-parts', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4),
	('everything-else', 'new', 'New', 'Unused, in its original packaging if it came with any.', 'new', 0),
	('everything-else', 'like-new', 'Like new', 'Used once or twice, with no visible wear.', 'used', 1),
	('everything-else', 'good', 'Good', 'Used, with minor signs of wear, and fully working.', 'used', 2),
	('everything-else', 'fair', 'Fair', 'Clearly used, with flaws shown in the photos.', 'used', 3),
	('everything-else', 'for-parts', 'For parts or not working', 'Does not work properly. Sold for parts or repair.', 'used', 4);
--> statement-breakpoint
INSERT INTO "attribute_definition" ("id", "vertical_id", "category_id", "key", "label", "type", "required", "facetable", "options", "unit", "min", "max", "position") VALUES
	('electronics:brand', 'electronics', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('home-garden:brand', 'home-garden', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('toys-games:brand', 'toys-games', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('sports-outdoors:brand', 'sports-outdoors', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('jewelry-watches:brand', 'jewelry-watches', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('baby-kids:brand', 'baby-kids', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('pets:brand', 'pets', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('vehicle-parts:brand', 'vehicle-parts', NULL, 'brand', 'Brand', 'text', false, true, NULL, NULL, NULL, NULL, 0);
--> statement-breakpoint
UPDATE "vertical" SET "position" = 0, "description" = 'Clothing, shoes, bags and accessories, new and secondhand.' WHERE "id" = 'fashion';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 1 WHERE "id" = 'electronics';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 2 WHERE "id" = 'home-garden';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 3, "description" = 'Things made, designed or restored by the person selling them.' WHERE "id" = 'handmade';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 4, "description" = 'New, used and vintage instruments and the gear around them.' WHERE "id" = 'music-gear';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 5 WHERE "id" = 'collectibles-art';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 6 WHERE "id" = 'books-media';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 7 WHERE "id" = 'toys-games';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 8 WHERE "id" = 'sports-outdoors';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 9 WHERE "id" = 'jewelry-watches';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 10 WHERE "id" = 'baby-kids';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 11 WHERE "id" = 'craft-supplies';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 12 WHERE "id" = 'pets';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 13 WHERE "id" = 'vehicle-parts';
--> statement-breakpoint
UPDATE "vertical" SET "position" = 14 WHERE "id" = 'everything-else';
--> statement-breakpoint
UPDATE "category" SET "name" = 'Jewelry' WHERE "id" = 'handmade/jewellery';
