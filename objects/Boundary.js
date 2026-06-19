export default class Boundary{
    constructor(x1,y1,x2,y2){
        this.x1=x1
        this.y1=y1
        this.x2=x2
        this.y2=y2
    }

    update(){
        //pass
    }

    draw(ctx){
        ctx.save();
        ctx.strokeStyle = "red";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(this.x1, this.y1);
        ctx.lineTo(this.x2, this.y2);
        ctx.stroke();
        ctx.restore();
    }
}