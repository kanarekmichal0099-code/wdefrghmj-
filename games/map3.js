// Map 3: Los Santos — sun-baked sprawl, beach, hills and downtown towers.
window.BLOCK_MAPS = window.BLOCK_MAPS || {};
window.BLOCK_MAPS.los_santos = {
  id:'los_santos', name:'Los Santos', layout:'grid', seed:933, centerX:0, centerZ:40,
  halfX:620, halfZ:485, gridX:88, gridZ:78, lotX:88, lotZ:78, roadWidth:10,
  minHeight:5, maxHeight:38, downtownMin:16, downtownRadius:185, density:.82,
  minW:20, maxW:48, minD:18, maxD:42, facades:[3,4,13,15,18,22,38], roofs:[18,22,33,13],
  treeCount:1050, hillMode:'losangeles', hillMax:34, waterRule:'losAngelesCoast',
  parks:[{x:350,z:230,w:125,d:145},{x:-300,z:330,w:145,d:105}], landmark:'los_santos',
  description:'Coastal city grid, downtown skyscrapers, desert hills and beach'
};
