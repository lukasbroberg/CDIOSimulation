export default class White_ball{
    constructor(x,y){
        this.x=x;
        this.y=y;
        this.is_picked_up=false;
    }

    draw(ctx){
        if(!this.is_picked_up){
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.beginPath();
            ctx.arc(0, 0, 10, 0, Math.PI * 2);
            ctx.fillStyle = "white";
            ctx.fill();
            ctx.restore();
        }
    }

    update(){

    }

    deliver(){
        self=null;
    }
}