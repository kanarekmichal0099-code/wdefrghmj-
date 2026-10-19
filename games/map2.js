// Map 2: Otwock — leafy Polish suburbs, rail station and woodland.
window.BLOCK_MAPS = window.BLOCK_MAPS || {};
window.BLOCK_MAPS.otwock = {
  id:'otwock', name:'Otwock', layout:'grid', seed:412, centerX:0, centerZ:30,
  halfX:455, halfZ:420, gridX:92, gridZ:86, lotX:92, lotZ:86, roadWidth:8,
  minHeight:3, maxHeight:8, downtownMin:4, downtownRadius:120, density:.62,
  minW:18, maxW:36, minD:16, maxD:30, facades:[9,14,19,21], roofs:[21,22,23,18],
  treeCount:6800, hillMode:'woodland', hillMax:9, waterRule:'otwockRiver',
  parks:[{x:-245,z:105,w:170,d:180},{x:245,z:-170,w:155,d:150}], landmark:'otwock',
  description:'Small-town streets, forest, rail tracks and a station plaza'
};
