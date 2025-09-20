
import Util from "./Util";
cc.Class({
    extends: cc.Component,

    properties: {
        coinPrefab:{
            default:null,
            type:cc.Prefab
        },
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        /*
        for(let i=0;i<100;i++)
        {
            let coin = cc.instantiate(this.coinPrefab);
            let x=Util.randRangeNumber(-10,10);
            let y=Util.randRangeNumber(-10,10);

            this.node.addChild(coin);
            coin.setPosition(x,y);
        }*/

        this.schedule(()=>{
            let coin = cc.instantiate(this.coinPrefab);
            let x=Util.randRangeNumber(-20,20);
            let y=Util.randRangeNumber(-20,20);

            this.node.addChild(coin);
            coin.setPosition(x,y);
        }, 0.02, 30,0);
    },

    // update (dt) {},
});
