// Map 6: New York — Manhattan-like grid, rivers, bridges, park and skyscrapers.
window.BLOCK_MAPS = window.BLOCK_MAPS || {};
window.BLOCK_MAPS.new_york = {
  id:'new_york', name:'New York', layout:'grid', seed:5501, centerX:0, centerZ:35,
  halfX:635, halfZ:470, gridX:72, gridZ:78, lotX:72, lotZ:78, roadWidth:8,
  minHeight:7, maxHeight:43, downtownMin:17, downtownRadius:310, density:.83,
  minW:18, maxW:38, minD:20, maxD:42, facades:[3,4,13,15,18,22,38], roofs:[18,22,33,13],
  treeCount:1350, hillMode:'flat', hillMax:2, waterRule:'newYorkRivers',
  parks:[{x:0,z:80,w:145,d:390},{x:-440,z:230,w:95,d:110}], landmark:'new_york',
  description:'Manhattan skyline, central park, waterfront and bridges'
};
