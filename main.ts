let Dont_use_this = 0
TerrainGen.createBlankWorld(999, 99)
TerrainGen.generateSurface(assets.tile`myTile3`, 1, 100)
TerrainGen.fillUnderground(assets.tile`myTile3`, assets.tile`myTile`, 3, assets.tile`myTile0`)
TerrainGen.scatterFoliage(assets.tile`myTile2`, assets.tile`myTile3`, 35)
TerrainGen.generateFullBiome(
9,
assets.tile`myTile3`,
assets.tile`myTile`,
assets.tile`myTile0`,
assets.tile`myTile2`,
Dont_use_this,
Dont_use_this
)
let mySprite = sprites.create(img`
    . . . . . . f f f f . . . . . . 
    . . . . f f f 2 2 f f f . . . . 
    . . . f f f 2 2 2 2 f f f . . . 
    . . f f f e e e e e e f f f . . 
    . . f f e 2 2 2 2 2 2 e e f . . 
    . . f e 2 f f f f f f 2 e f . . 
    . . f f f f e e e e f f f f . . 
    . f f e f b f 4 4 f b f e f f . 
    . f e e 4 1 f d d f 1 4 e e f . 
    . . f e e d d d d d d e e f . . 
    . . . f e e 4 4 4 4 e e f . . . 
    . . e 4 f 2 2 2 2 2 2 f 4 e . . 
    . . 4 d f 2 2 2 2 2 2 f d 4 . . 
    . . 4 4 f 4 4 5 5 4 4 f 4 4 . . 
    . . . . . f f f f f f . . . . . 
    . . . . . f f . . f f . . . . . 
    `, SpriteKind.Player)
controller.moveSprite(mySprite)
TerrainGen.spawnOnSurface(mySprite, 1)
scene.cameraFollowSprite(mySprite)
