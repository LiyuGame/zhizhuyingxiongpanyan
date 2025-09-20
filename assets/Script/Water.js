
const AppMain = require("./AppMain");
const Game=require("./Game");
cc.Class({
    extends: cc.Component,

    properties: {
        waveSpeed: 150,

        waveDir: -1,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad() {
        this.riseSpeed = 150;
        this.spriteNode = this.node.children[0];
    },

    start() {

    },

    getHeight: function () {
        return this.spriteNode.height;
    },

    setHeight:function(height)
    {
        for(let i=0;i<this.node.childrenCount;i++)
        {
            this.node.children[i].height=height;
        }
    },

    reset: function () {
        this.riseSpeed = 150;
        this.node.y = 0;
        for (let i = 0; i < this.node.childrenCount; i++) {
            this.node.children[i].height = 100;
        }
    },

    update(dt) {
        if (this.waveDir === -1) {
            this.node.x -= this.waveSpeed * dt;
            if (this.node.x <= -AppMain.instance.designResolutionWidth)
                this.node.x = 0;
        }
        else {
            this.node.x += this.waveSpeed * dt;
            if (this.node.x >= 0)
                this.node.x = -AppMain.instance.designResolutionWidth;
        }

        if (AppMain.instance.gameStarted) {
            for (let i = 0; i < this.node.childrenCount; i++) {
                this.node.children[i].height += this.riseSpeed * dt;
            }

            let sceneNode = Game.instance.stonesNode.parent;
            this.node.y = sceneNode.y;
        }

    },
});
