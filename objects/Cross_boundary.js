export default class Cross_boundary{
    constructor(x,y,width,height){
        this.x=x;
        this.y=y;
        this.width=width;
        this.height=height;
    }

    draw(ctx){
        ctx.save();
        // Draw a red cros at x and y
        ctx.translate(this.x,this.y);
        ctx.fillStyle = "red";
        // Horizontal bar
        ctx.fillRect(-this.width / 2, -5, this.width, 10);
        // Vertical bar
        ctx.fillRect(-5, -this.height / 2, 10, this.height);
        ctx.restore();
    }

    update(){
        //Pass. It is a static object
    }
}