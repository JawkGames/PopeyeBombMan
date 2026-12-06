// Dünya ve bölüm adlarının İngilizce listesi (levels/index.json ile aynı sıra).
// Dil dosyaları kendi çevirilerini aynı sırayla verir; makeTitles İngilizce ad → çeviri tablosu kurar.
export const WORLD_NAMES = ["Sunny Harbor", "Fishing Village", "Pirate Docks", "Cargo Ship", "Tropical Island", "Underground Smuggler Caves", "Haunted Shipwreck", "Frozen Harbor", "Industrial Shipyard", "Pirate Fortress"];
export const LEVEL_NAMES = ["Morning Pier", "Crate Wharf", "Lighthouse Quay", "Bollard Lane", "Harbor Watch", "Net Mender's Alley", "Smokehouse Row", "Barrel Market", "Salt Marsh Pier", "Village Breakwater", "Cutlass Cove", "Rum Runner's Dock", "Black Flag Berth", "Lantern Jetty", "Corsair Anchorage", "Upper Deck", "Container Corridor", "Midship Hold", "Boiler Deck", "Captain's Bridge", "Palm Lagoon", "Bamboo Maze", "Coconut Ridge", "Tiki Courtyard", "Volcano Shore", "Crystal Grotto", "Tide Tunnel", "Smuggler's Vault", "Echo Cavern", "Deep Anchor Chamber", "Sunken Forecastle", "Barnacle Passage", "Phantom Galley", "Cursed Quarterdeck", "Captain's Ghost Hold", "Frostbite Quay", "Glacier Slipway", "Icebreaker Basin", "Blizzard Pier", "Polar Lighthouse", "Iron Drydock", "Riveted Foundry", "Crane Walkway", "Turbine Yard", "Steel Dreadnought", "Outer Ramparts", "Cannon Bastion", "Powder Magazine", "Admiral's Keep", "Captain's Final Stand"];

/** worlds: 10 dünya adı, levels: 50 bölüm adı, bonus: (dünyaNo) => bonus bölümü adı */
export function makeTitles(worlds, levels, bonus) {
  const t = {};
  WORLD_NAMES.forEach((en, i) => { if (worlds[i]) t[en] = worlds[i]; });
  LEVEL_NAMES.forEach((en, i) => { if (levels[i]) t[en] = levels[i]; });
  for (let n = 1; n <= WORLD_NAMES.length; n++) t[`World ${n} Treasure Bonus!`] = bonus(n);
  return t;
}
