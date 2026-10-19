// Map 4: Moscow — circular boulevards, radial roads and a Kremlin-style centre.
window.BLOCK_MAPS = window.BLOCK_MAPS || {};
window.BLOCK_MAPS.moscow = {
  id:'moscow', name:'Moscow', layout:'radial', seed:1701, centerX:0, centerZ:120,
  halfX:570, halfZ:500, gridX:92, gridZ:88, lotX:84, lotZ:82, roadWidth:11,
  ringSpacing:142, spokes:8, minHeight:6, maxHeight:34, downtownMin:12, downtownRadius:210, density:.78,
  minW:20, maxW:42, minD:18, maxD:38, facades:[3,13,14,18,22,38], roofs:[18,22,33,23],
  treeCount:2600, hillMode:'rolling', hillMax:7, waterRule:'moscowRiver',
  parks:[{x:-310,z:80,w:135,d:170},{x:305,z:260,w:130,d:145}], landmark:'moscow',
  description:'Radial boulevards, river, broad squares and red-brick landmark walls'
};
