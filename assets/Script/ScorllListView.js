cc.Class({
    extends: cc.Component,

    properties: {
        scrollView: {
            default: null,
            type: cc.ScrollView
        },

        itemWidth:100,
        itemHeight: 100,

        itemCountPerLine:1,
        xSpace: 0,
        ySpace: 0, // space between each item
        bufferZone: 0, // when item is away from bufferZone, we relocate it

    },

    // use this for initialization
    onLoad: function ()
    {
        this.content = this.scrollView.content;
        this.items = []; // array to store spawned items

        this.updateTimer = 0;
        this.updateInterval = 0.2;
        this.lastContentPosY = 0; // use this variable to detect if we are scrolling up or down
    },

    clear:function()
    {
        this.items=[];
        this.content.destroyAllChildren();
        this.content.removeAllChildren();
    },

    init: function ()
    {
        //计算content区域高度
        this.totalCount=this.items.length;
        if(this.totalCount<1)
            return;
        this.content.height = (this.totalCount/this.itemCountPerLine) * (this.itemHeight + this.ySpace) + this.ySpace;

        let lineNumber = 0;
        let colNumber = 0;
        let xpos = 0;
        let ypos = 0;
        let contentWidth=this.itemCountPerLine * this.itemWidth + (this.itemCountPerLine-1)*this.xSpace;
        let xStartPos=contentWidth * -0.5 + this.itemWidth*0.5;
        for (let i = 0; i < this.totalCount; ++i)
        {
            lineNumber = Math.floor(i / this.itemCountPerLine);
            colNumber=i%this.itemCountPerLine;

            let item = this.items[i];
            this.content.addChild(item);

            xpos =xStartPos + colNumber * (item.width + this.xSpace);
            ypos = -item.height * (0.5 + lineNumber) - this.ySpace * (lineNumber + 1);

            item.setPosition(xpos, ypos);
        }
    },

    scrollTo: function (pos)
    {
        this.scrollView.scrollToOffset(pos, 0.7);
    },

    /*
    updateItems: function ()
    {
        let levelItem = null;
        for (let i = 0; i < this.items.length; i++)
        {
            levelItem = this.items[i].getComponent("LevelItem");
            levelItem.updateState();
        }
    },*/

    getPositionInView: function (item)
    {
        // get item position in scrollview's node space
        let worldPos = item.parent.convertToWorldSpaceAR(item.position);
        let viewPos = this.scrollView.node.convertToNodeSpaceAR(worldPos);
        return viewPos;
    },

    update: function (dt)
    {
        this.updateTimer += dt;
        if (this.updateTimer < this.updateInterval)
            return; // we don't need to do the math every frame
        this.updateTimer = 0;
        let items = this.items;
        let buffer = this.bufferZone;
        let isDown = this.scrollView.content.y < this.lastContentPosY; // scrolling direction
        let offset = (this.itemHeight + this.ySpace) * items.length;
        for (let i = 0; i < items.length; ++i)
        {
            let viewPos = this.getPositionInView(items[i]);
            if (isDown)
            {
                // if away from buffer zone and not reaching top of content
                if (viewPos.y < -buffer && items[i].y + offset < 0)
                {
                    items[i].y=items[i].y + offset;
                    let levelItem = items[i].getComponent('LevelItem');
                    //let itemId = item.itemID - items.length; // update item id
                    //item.updateItem(i, itemId);
                }
            }
            else
            {
                // if away from buffer zone and not reaching bottom of content
                if (viewPos.y > buffer && items[i].y - offset > -this.content.height)
                {
                    items[i].y=items[i].y - offset;
                    let levelItem = items[i].getComponent('LevelItem');
                    //let itemId = item.itemID + items.length;
                    //item.updateItem(i, itemId);
                }
            }
        }
        // update lastContentPosY
        this.lastContentPosY = this.scrollView.content.y;
    },

    addItem: function ()
    {
        this.content.height = (this.totalCount + 1) * (this.itemHeight + this.ySpace) + this.ySpace; // get total content height
        this.totalCount = this.totalCount + 1;
    },

    removeItem: function ()
    {
        if (this.totalCount - 1 < 30)
        {
            cc.error("can't remove item less than 30!");
            return;
        }

        this.content.height = (this.totalCount - 1) * (this.itemHeight + this.ySpace) + this.ySpace; // get total content height
        this.totalCount = this.totalCount - 1;
    },
});
