

cc.Class({
    extends: cc.Component,

    properties: {
        rankNumberLabel: {
            default: null,
            type: cc.Label
        },

        header: {
            default: null,
            type: cc.Sprite
        },

        nickNameLabel: {
            default: null,
            type: cc.Label
        },

        scoreLabel: {
            default: null,
            type: cc.Label
        },

        bgNode: {
            default: null,
            type: cc.Node
        },
    },



    // LIFE-CYCLE CALLBACKS:

    onLoad() {

    },

    start() {

    },

    setData: function (data, i) {
        if (i % 2 === 0)
            this.bgNode.active = true;
        else
            this.bgNode.active = false;
        //设置rank number
        this.rankNumberLabel.string = "" + data.rank;
        this.rankNumberLabel.node.setScale(1, 1);
        if (data.rank === 1)
            this.rankNumberLabel.node.color = cc.color(0, 0, 0, 0).fromHEX("#FF8B3B");
        else if (data.rank === 2)
            this.rankNumberLabel.node.color = cc.color(0, 0, 0, 0).fromHEX("#F8B551");
        else if (data.rank === 3)
            this.rankNumberLabel.node.color = cc.color(0, 0, 0, 0).fromHEX("#FFD493");
        else {
            this.rankNumberLabel.node.color = cc.Color.WHITE;
            this.rankNumberLabel.node.setScale(0.9, 0.9);
        }

        //设置header
        if (data.image_url.length > 0) {
            cc.loader.load({
                url: data.image_url, type: 'png'
            }, (err, texture) => {
                if (err)
                    console.error(err);
                this.header.spriteFrame = new cc.SpriteFrame(texture);
            });
        }

        this.nickNameLabel.string = data.nick;
        this.scoreLabel.string = data.points;

    },

    // update (dt) {},
});
