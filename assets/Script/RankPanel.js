
import {ApiUrl} from "./GameDef";
const AppMain=require("./AppMain");
cc.Class({
    extends: cc.Component,

    properties: {
        itemPrefab:{
            default:null,
            type:cc.Prefab
        },

        prePageBtn:{
            default:null,
            type:cc.Sprite
        },

        nextPageBtn:{
            default:null,
            type:cc.Sprite
        },

        pageBtnSprites:{
            default:[],
            type:[cc.SpriteFrame]
        },
    },

    // LIFE-CYCLE CALLBACKS:
    onLoad () {
        this.scrollListView=this.node.getComponent("ScorllListView");

        this.pageNum=0;

        this.pageInFade=false;
    },

    show:function()
    {
        if(this.pageInFade)
            return;

        this.node.active=true;
        this.pageNum=0;
        this.prePageBtn.node.active=false;
        this.nextPageBtn.node.active=false;
        this.requestPageContent(this.pageNum);

        this.pageInFade=true;
        this.node.scale=0.4;
        this.node.opacity=0;
        let fade=cc.fadeTo(0.3, 255);
        this.node.runAction(fade);

        let scaleAct = cc.scaleTo(0.3, 1,1).easing(cc.easeBackOut());
        let seq = cc.sequence(scaleAct, cc.callFunc(() =>
        {
            this.pageInFade=false;

        }));

        this.node.runAction(seq);

    },

    hide:function()
    {
        if(this.pageInFade)
            return;
        this.pageInFade=true;
        let scaleAct = cc.scaleTo(0.3, 0.4,0.4).easing(cc.easeBackIn());
        let seq = cc.sequence(scaleAct, cc.callFunc(() =>
        {
            this.node.active=false;
            this.prePageBtn.node.active=false;
            this.nextPageBtn.node.active=false;
            let mainMenu=this.node.parent.getComponent("MainMenu");
            mainMenu.showMainMenuDirectly();

            this.pageInFade=false;

        }));

        let fade=cc.fadeTo(0.3, 0);
        this.node.runAction(seq);
        this.node.runAction(fade);

    },

    onPrePageBtnClicked:function()
    {
        if(this.pageNum>0)
        {
            this.pageNum--;
            this.requestPageContent(this.pageNum);
        }
    },

    onNextPageBtnClicked:function()
    {
        if(this.pageNum<9)
        {
            this.pageNum++;
            this.requestPageContent(this.pageNum);
        }
    },

    requestPageContent:function(page)
    {
        if(page>=0 && page<=9)
        {
            let data = {
                "page_num": page,
            };

            let request = cc.loader.getXMLHttpRequest();
            request.open("POST", ApiUrl.GetRankUrl, true);
            //request.setRequestHeader("Content-Type", "text/plain;charset=UTF-8");
            request.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
            request.setRequestHeader("Miniuid", AppMain.instance.platform.uid);
            request.onreadystatechange = ()=>
            {
                if (request.readyState === 4 && (request.status >= 200 && request.status < 300))
                {
                    console.log("XML status=" + request.status + " res=" + request.responseText);
                    let dataObj=JSON.parse(request.responseText);

                    if(dataObj.data.ranks!==null)
                    {
                        this.updateItems(dataObj);

                        this.prePageBtn.node.active = true;
                        this.nextPageBtn.node.active = true;
                        if (page === 0)
                        {
                            let preBtn = this.prePageBtn.node.getComponent(cc.Button);
                            preBtn.interactable = false;
                            this.prePageBtn.spriteFrame = this.pageBtnSprites[0];
                        } else
                        {
                            let preBtn = this.prePageBtn.node.getComponent(cc.Button);
                            preBtn.interactable = true;
                            this.prePageBtn.spriteFrame = this.pageBtnSprites[2];
                        }

                            if (page >= 9 || dataObj.data.ranks.length < 11)
                            {
                                let nextBtn = this.nextPageBtn.node.getComponent(cc.Button);
                                nextBtn.interactable = false;
                                this.nextPageBtn.spriteFrame = this.pageBtnSprites[1];
                            } else
                            {
                                let nextBtn = this.nextPageBtn.node.getComponent(cc.Button);
                                nextBtn.interactable = true;
                                this.nextPageBtn.spriteFrame = this.pageBtnSprites[3];
                            }

                    }
                }
            };
            let strData = JSON.stringify(data);
            request.send(strData);
        }
    },

    updateItems:function (data)
    {

        this.scrollListView.clear();
        if(data.data.ranks===null || data.data.ranks===undefined)
            return;
        let loop=data.data.ranks.length;
        if(loop>10)
            loop=10;
        for(let i=0;i<loop;i++)
        {
            let itemObj = cc.instantiate(this.itemPrefab);
            let itemComponent=itemObj.getComponent("RankItem");
            itemComponent.setData(data.data.ranks[i],i);
            //add to scrollview
            this.scrollListView.items.push(itemObj);
        }

        this.scrollListView.init();
    },

    start () {

    },

    // update (dt) {},
});
