// Learn cc.Class:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        //类型ID
        typeId:{
            default:0
        },

        //原始半径
        originRadius:44,

        xpos:{
            default:0,
            visible:false
        },

        ypos:{
            default:0,
            visible:false
        },

        //缩放值
        scale:{
            default:1,
            visible:false
        },

        radius:{
            default:44,
            visible:false
        },
    },

});
