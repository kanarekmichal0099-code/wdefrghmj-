// Map 5: Tokyo — very dense blocks, narrow streets, neon districts and elevated rail.
window.BLOCK_MAPS = window.BLOCK_MAPS || {};
window.BLOCK_MAPS.tokyo = {
  id:'tokyo', name:'Tokyo', layout:'grid', seed:2405, centerX:0, centerZ:25,
  halfX:650, halfZ:470, gridX:52, gridZ:50, lotX:52, lotZ:50, roadWidth:6,
  minHeight:5, maxHeight:37, downtownMin:12, downtownRadius:430, density:.86,
  minW:14, maxW:30, minD:14, maxD:28, facades:[3,4,13,15,18,22,35,36], roofs:[18,22,33,13],
  treeCount:900, hillMode:'rolling', hillMax:5, waterRule:'tokyoRiver',
  parks:[{x:-365,z:60,w:120,d:120},{x:280,z:-245,w:105,d:115}], landmark:'tokyo',
  description:'Dense neon-style city blocks, canals, pagoda and elevated rail line'
};
