//% color="#246B5E" icon="\uf0ac" block="Terrain Gen"
namespace TerrainGen {
    function getMapCols(): number {
        const tm = game.currentScene().tileMap;
        return tm ? (tm.areaWidth() >> 4) : 0;
    }

    function getMapRows(): number {
        const tm = game.currentScene().tileMap;
        return tm ? (tm.areaHeight() >> 4) : 0;
    }

    /**
     * Block 1: Creates an empty tilemap of the given columns and rows.
     */
    //% blockId=terraingen_create_blank
    //% block="create blank world width $cols height $rows"
    //% cols.defl=60 cols.min=10 cols.max=999
    //% rows.defl=30 rows.min=10 rows.max=99
    //% weight=100
    export function createBlankWorld(cols: number, rows: number): void {
        const data = pins.createBuffer(4 + cols * rows);
        data.setNumber(NumberFormat.UInt16LE, 0, cols);
        data.setNumber(NumberFormat.UInt16LE, 2, rows);
        const blankTile = image.create(16, 16);
        const newMap = tiles.createTilemap(
            data,
            image.create(cols, rows),
            [blankTile],
            TileScale.Sixteen
        );
        scene.setTileMapLevel(newMap);
    }

    /**
     * Block 2: Generates the top surface terrain line across the tilemap.
     */
    //% blockId=terraingen_generate_surface
    //% block="generate surface with $surfaceTile steepness $steepness change chance $chance\\%"
    //% surfaceTile.shadow=tileset_tile_picker
    //% steepness.defl=1 steepness.min=0 steepness.max=5
    //% chance.defl=35 chance.min=0 chance.max=100
    //% inlineInputMode=inline
    //% weight=90
    export function generateSurface(surfaceTile: Image, steepness: number, chance: number): void {
        const cols = getMapCols();
        const rows = getMapRows();
        const midRow = Math.round(rows / 2);
        let heightOffset = 0;

        for (let col = 0; col < cols; col++) {
            const targetRow = Math.constrain(midRow + heightOffset, 1, rows - 2);
            const loc = tiles.getTileLocation(col, targetRow);
            tiles.setTileAt(loc, surfaceTile);
            tiles.setWallAt(loc, true);

            if (Math.percentChance(chance)) {
                heightOffset += randint(-steepness, steepness);
                heightOffset = Math.constrain(heightOffset, -(midRow - 2), midRow - 2);
            }
        }
    }

    /**
     * Block 3: Fills everything beneath the surface tile with top-soil and deep-stone layers.
     */
    //% blockId=terraingen_fill_underground
    //% block="fill underground below $surfaceTile with top layer $dirtTile (depth $dirtDepth) and deep layer $stoneTile"
    //% surfaceTile.shadow=tileset_tile_picker
    //% dirtTile.shadow=tileset_tile_picker
    //% dirtDepth.defl=3 dirtDepth.min=1 dirtDepth.max=20
    //% stoneTile.shadow=tileset_tile_picker
    //% inlineInputMode=inline
    //% weight=80
    export function fillUnderground(
        surfaceTile: Image,
        dirtTile: Image,
        dirtDepth: number,
        stoneTile: Image
    ): void {
        const cols = getMapCols();
        const rows = getMapRows();

        for (let col = 0; col < cols; col++) {
            let foundSurface = false;
            let depth = 0;

            for (let row = 0; row < rows; row++) {
                const loc = tiles.getTileLocation(col, row);
                if (!foundSurface) {
                    if (tiles.tileAtLocationEquals(loc, surfaceTile)) {
                        foundSurface = true;
                    }
                } else {
                    depth++;
                    if (depth <= dirtDepth) {
                        tiles.setTileAt(loc, dirtTile);
                    } else {
                        tiles.setTileAt(loc, stoneTile);
                    }
                    tiles.setWallAt(loc, true);
                }
            }
        }
    }

    /**
     * Block 4: Scatters ground cover (flowers or grass) one tile above the surface.
     */
    //% blockId=terraingen_scatter_foliage
    //% block="scatter $foliageTile above $surfaceTile at $chance\\% chance"
    //% foliageTile.shadow=tileset_tile_picker
    //% surfaceTile.shadow=tileset_tile_picker
    //% chance.defl=35 chance.min=0 chance.max=100
    //% inlineInputMode=inline
    //% weight=70
    export function scatterFoliage(foliageTile: Image, surfaceTile: Image, chance: number): void {
        const cols = getMapCols();
        const rows = getMapRows();

        for (let col = 0; col < cols; col++) {
            for (let row = 1; row < rows; row++) {
                const loc = tiles.getTileLocation(col, row);
                if (tiles.tileAtLocationEquals(loc, surfaceTile)) {
                    const above = tiles.getTileLocation(col, row - 1);
                    if (Math.percentChance(chance)) {
                        tiles.setTileAt(above, foliageTile);
                    }
                    break;
                }
            }
        }
    }

    /**
     * Block 5: Applies a complete preset biome theme (sky color + surface/underground/foliage tiles).
     */
    //% blockId=terraingen_apply_biome
    //% block="generate full biome sky color $skyColor=colorindexpicker surface $surfaceTile dirt $dirtTile deep $stoneTile foliage $foliageTile steepness $steepness change $chance\\%"
    //% skyColor.defl=9
    //% surfaceTile.shadow=tileset_tile_picker
    //% dirtTile.shadow=tileset_tile_picker
    //% stoneTile.shadow=tileset_tile_picker
    //% foliageTile.shadow=tileset_tile_picker
    //% steepness.defl=1
    //% chance.defl=35
    //% inlineInputMode=external
    //% weight=60
    export function generateFullBiome(
        skyColor: number,
        surfaceTile: Image,
        dirtTile: Image,
        stoneTile: Image,
        foliageTile: Image,
        steepness: number,
        chance: number
    ): void {
        scene.setBackgroundColor(skyColor);
        generateSurface(surfaceTile, steepness, chance);
        fillUnderground(surfaceTile, dirtTile, 3, stoneTile);
        scatterFoliage(foliageTile, surfaceTile, 40);
    }

    /**
     * Block 6: Spawns the player safely at the left edge just above the generated surface.
     */
    //% blockId=terraingen_spawn_player
    //% block="spawn $sprite on surface at column $col"
    //% sprite.shadow=variables_get
    //% sprite.defl=mySprite
    //% col.defl=1 col.min=0
    //% weight=50
    export function spawnOnSurface(sprite: Sprite, col: number): void {
        if (!sprite) return;
        const rows = getMapRows();
        const safeCol = Math.constrain(col, 0, getMapCols() - 1);

        for (let row = 0; row < rows; row++) {
            if (tiles.tileAtLocationIsWall(tiles.getTileLocation(safeCol, row))) {
                tiles.placeOnTile(sprite, tiles.getTileLocation(safeCol, Math.max(0, row - 1)));
                return;
            }
        }
        tiles.placeOnTile(sprite, tiles.getTileLocation(safeCol, Math.round(rows / 2) - 1));
    }
}