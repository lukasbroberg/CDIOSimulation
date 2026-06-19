export default class Goal{
    constructor(x,y,width,height){
        this.x=x
        this.y=y
        this.width=width
        this.height=height
    }

    update(){
        //pass
    }

    draw(ctx){
        ctx.save();
        // Draw a red cros at x and y
        ctx.translate(this.x,this.y);
        ctx.fillStyle = "green";
        // Horizontal bar
        ctx.fillRect(-this.width/2,-this.height/2,this.width,this.height);
        ctx.restore();
    }
}