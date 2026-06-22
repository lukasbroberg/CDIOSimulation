import distanceToObject from "../../helpers/distanceToObject.js";
import { RobotConfig } from "./RobotConfig.js";

export default class Robot{
    constructor(x, y, rotation){
        this.x = x;
        this.y = y;
        this.rotation=rotation;
        this.width=40
        this.height=20
        this.speed=1;
        this.currentSpeed=this.speed;
        this.turnSpd=1; //Tager ca. 1 sekund at dreje 360 grader
        this.currentTurnSpd=this.turnSpd;
        this.turnSpd=3
        this.target=null;
        this.currentCommand = null;
        this.commandStartFrame = null;
        this.commandDuration=0;
        this.isInCooldown = false;
        this.cooldownStartFrame = null;
        this.pickedUpBalls = 0;
        this.commands = {
            "moveForward": () => {
                this.moveForward();
            },
            "turnLeft": () => {
                this.turnLeft();
            },
            "turnRight": () => {
                this.turnRight();
            },
            "collect": () => {
                this.collect();
            },
            "release": () => {
                this.release();
            }
        }
    }

    moveForward(){
        this.x += Math.cos(this.rotation*Math.PI/180)*this.currentSpeed
        this.y += Math.sin(this.rotation*Math.PI/180)*this.currentSpeed

    }

    turnLeft(time){
        this.rotation-=this.turnSpd;
    }

    turnRight(){
        this.rotation+=this.turnSpd;
    }

    collect(ball){
        if(this.target){
            this.pickedUpBalls++;
            this.target=null;
        }
        return;
    }

    release(){
        if(this.pickedUpBalls>0){
            this.pickedUpBalls--;
        }
        return;
    }

    // Returns the shortest angular delta (-180 to 180) from current rotation to a target angle
    getAngleDelta(targetAngle) {
        let delta = (targetAngle - this.rotation) % 360;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        return delta;
    }

    // Returns true if the robot is facing the target within a given tolerance (degrees)
    isFacingTarget(targetAngle, tolerance = RobotConfig.angleTolerance) {
        return Math.abs(this.getAngleDelta(targetAngle)) <= tolerance;
    }


    update(){
        
    }

    getNearestWhiteBall(balls){
        var closest = null;
        var distanceToClosest = null;
        for(var i=0; i<balls.length; i++){
            if(balls[i]==null) continue;
            var d = distanceToObject(this,balls[i]);
// should be < because we want the closest ball
            if(d < distanceToClosest || distanceToClosest==null){
                closest=balls[i]
                distanceToClosest=d;
            }
        }
        return closest;
    }

    executeCommand(command){
        if(command in this.commands){
            this.commands[command]();
        }else{
            console.log("Non existing command")
        }

    }

    draw(ctx){
        ctx.save();
        // Translate to robot's position and rotate
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        // Draw blue rectangle centered on the robot
        ctx.fillStyle = "blue";
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.restore();
    }


}