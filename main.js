import Robot from './objects/Robot/Robot.js';
import Cross_boundary from './objects/Cross_boundary.js'
import Boundary from './objects/Boundary.js';
import White_ball from './objects/White_ball.js';
import Goal from './objects/Goal.js';
import getAngleToObject from './helpers/getAngleToObject.js';
import distanceToObject from './helpers/distanceToObject.js';
import { RobotConfig } from './objects/Robot/RobotConfig.js';
import { buildPath, getPathCost } from './helpers/pathPlanner.js';


const TARGET_FPS = 120
const FRAME_INTERVAL_MS = 1000/TARGET_FPS;
let frame = 0;
let prevTimeMs = 0;
let accumulator = 0;
let currentState = null;
let prevState = null;

const canvas = document.getElementById("mainCanvas")
const ctx = canvas.getContext("2d");

let objects = [];
let balls = [];
let smallGoal;
let largeGoal;
let robot = null;
let crossBoundary = null;
let currentPath = [];


let loopStarted = false;
const runButton = document.getElementById("runButton");
runButton.addEventListener("click", (e) => {
    if(loopStarted){
        loopStarted=false;
    }else{
        loopStarted=true;
        update();
    }
})

function main(){
    create_scene()
    if(loopStarted){
        update(); //Start loop
    }
}
function getField() {
    return {
        left: canvas.width / 6,
        top: canvas.height / 7,
        right: canvas.width - canvas.width / 6,
        bottom: canvas.height - canvas.height / 7
    };
}
function keepRobotInsideField() {
    const field = getField();
    const margin = 25;

    robot.x = Math.max(
        field.left + margin,
        Math.min(field.right - margin, robot.x)
    );

    robot.y = Math.max(
        field.top + margin,
        Math.min(field.bottom - margin, robot.y)
    );
}
function planPathTo(target) {
    currentPath = buildPath(
        robot,
        target,
        crossBoundary,
        getField()
    );

    robot.target = currentPath[0];
}

function create_scene(){
    //Intialize bakcground
    init_objects();
    updateDraw();
}


function update(currentTimeMs){
    if(!loopStarted) return;

    requestAnimationFrame(update);

    const delta = currentTimeMs-prevTimeMs
    if(delta < FRAME_INTERVAL_MS) return;
    prevTimeMs = currentTimeMs;
    frame++;

    updatePhysics();
    updateRobotStateLoop(frame);
    updateDraw();


}

function updateDraw(){

    // Clear canvas each frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    //Update drawings based on the instances positions
    ctx.fillStyle = "gray";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    for(var i=0; i<objects.length; i++){
        if(objects[i]==null) continue;
        objects[i].draw(ctx);
    }
}

function updatePhysics(){
    for(var i=0; i<objects.length; i++){
        if(objects[i]==null) continue;
        objects[i].update();
    }
   // if (robot) {
      //  keepRobotInsideField();
   // }
}

function updateRobotStateLoop(){
    if(currentState==null){
        return currentState="FindNearestBall";
    }


        if(robot.currentCommand && robot.commandStartFrame){
        const elapsedSeconds = (frame-robot.commandStartFrame)/TARGET_FPS;

        //Command is finished, start cooldown
        if(elapsedSeconds>=robot.commandDuration){
            robot.currentCommand = null;
            robot.commandStartFrame = null;
            robot.isInCooldown = true;
            robot.cooldownStartFrame = frame;
        }else{
            //execute command while time is still running
            robot.executeCommand(robot.currentCommand)
        }
        return;
    }

    // Check if in cooldown
    if (robot.isInCooldown && robot.cooldownStartFrame) {
        console.log("cooldown")

        const cooldownElapsed = (frame - robot.cooldownStartFrame)/TARGET_FPS;
        if (cooldownElapsed >= 1.0) { // 1s cooldown
            robot.isInCooldown = false;
            robot.cooldownStartFrame = null;
        }
        return;
    }


    console.log(currentState)

    switch (currentState) {
    case "FindNearestBall":

        if (robot.target) {
            currentState = "AlignWithTarget";
            break;
        }

    for (const ball of balls) {
        if (ball == null) {
            continue;
        }

        const path = buildPath(
            robot,
            ball,
            crossBoundary,
            getField()
        );

        const cost = getPathCost(
            path,
            robot
        );

        console.log("Ball:", ball.x, ball.y, "Cost:", cost);
        }

        const nearestBall = robot.getNearestWhiteBall(balls);

        if (!nearestBall) {
            break;
        }

        planPathTo(nearestBall);

        console.log("Current path:", currentPath);

        currentState = "AlignWithTarget";

        break;
        
    
        case "AlignWithTarget":

            if (!robot.target) {

                currentState =
                    "FindNearestBall";

                break;
            }

        
        const targetAngle = getAngleToObject(robot.x, robot.y, robot.target.x, robot.target.y);
         console.log("target angle: " + targetAngle)
        // Close enough — move on
        if (robot.isFacingTarget(targetAngle)) {
            currentState = "MoveTowardsTarget";
            break;
        }

            // Decide shortest turn direction
            const delta = robot.getAngleDelta(targetAngle);

            //Time the command is executed for
            robot.currentCommand = delta > 0 ? "turnRight" : "turnLeft";
            robot.commandDuration = (Math.abs(delta/360))*1.0;
            robot.commandStartFrame = frame;
            break;

        case "MoveTowardsTarget":
            var distance = distanceToObject(robot,robot.target);

            console.log("Robot position:", robot.x, robot.y);
            console.log("Target position:", robot.target.x, robot.target.y);
            console.log("Distance to target:", distance);
            
            //If robot is not facing ball no more
            if (!robot.isFacingTarget(getAngleToObject(robot.x, robot.y, robot.target.x, robot.target.y))) {
                currentState = "AlignWithTarget";
                break;
            }
            
            if (Math.abs(distance) < RobotConfig.distanceTolerance) {

            // If the current target is only a navigation point,
            // move to the next point in the planned path.
            if (!(robot.target instanceof White_ball) && !(robot.target instanceof Goal)) {
            currentPath.shift();

            if (currentPath.length <= 0) {
                currentState = "DropBall";
                break;
            }

            robot.target = currentPath[0];
            currentState = "AlignWithTarget";
            break;
            }

            if (robot.target instanceof White_ball) {
                currentState = "PickupBall";
            } else if (robot.target instanceof Goal) {
                currentState = "DropBall";
            }

            break;
        }

            
            robot.currentCommand = "moveForward";
            robot.commandDuration = (distance/TARGET_FPS)*1.0; // 1s
            robot.commandStartFrame = frame;
            break;
        
        case "PickupBall":
            var distance = distanceToObject(robot,robot.target);
            var closeToTarget = Math.abs(distance)>RobotConfig.distanceTolerance
            if(closeToTarget){
                currentState="MoveTowardsTarget";
                break;
            }

            robot.pickedUpBalls++;

            robot.currentCommand = "collect";
            robot.commandDuration = 1.0;
            robot.commandStartFrame = frame;

            var index = balls.indexOf(robot.target);
            balls[index] = null;

            var i_index = objects.indexOf(robot.target);
            objects[i_index] = null;

            robot.target = null;

            if (balls.some(ball => ball !==null)) {
                currentState="FindNearestBall";
            } else {
                currentState="FindSmallGoal";
            }
            break;
        
        case "DropBall":

    if (robot.pickedUpBalls <= 0) {
        robot.target = null;
        currentPath = [];
        currentState = "FindNearestBall";
        break;
    }

    robot.currentCommand = "release";
    robot.commandDuration = 1.0;
    robot.commandStartFrame = frame;

    robot.pickedUpBalls = 0;
    robot.target = null;
    currentPath = [];

    currentState = "FindNearestBall";

    break;
        
        case "FindSmallGoal":
    if (robot.pickedUpBalls <= 0) {
        currentState = "FindNearestBall";
        break;
    }

    const fieldToGoal = {
        left: canvas.width / 6,
        top: canvas.height / 7,
        right: canvas.width - canvas.width / 6,
        bottom: canvas.height - canvas.height / 7
    };

    const goalTarget = {
    x: smallGoal.x + 80,
    y: smallGoal.y,
    };

    currentPath = buildPath(
        robot,
        goalTarget,
        crossBoundary,
        fieldToGoal
    );

    robot.target = currentPath[0];
    currentState = "AlignWithTarget";
    break;
            

    default:
        break;
    }


    prevState=currentState;

}

function init_objects(){

    var width_off = 6
    var height_off = 7

    //Create robot
    const _robot = new Robot(canvas.width/2-canvas.width/width_off,canvas.height/2,80);
    objects.push(_robot);
    robot = _robot;
    

    //Create cross_boundary
    crossBoundary = new Cross_boundary(canvas.width/2, canvas.height/2, 80, 80)
    objects.push(crossBoundary);
    
    //Create bounadaries
    const left_boundary = new Boundary(canvas.width/width_off,canvas.height/height_off,canvas.width/width_off,canvas.height-canvas.height/height_off)
    objects.push(left_boundary)

    const right_boundary = new Boundary(canvas.width-canvas.width/width_off,canvas.height/height_off,canvas.width-canvas.width/width_off,canvas.height-canvas.height/height_off)
    objects.push(right_boundary)

    //Create bounadries
    const up_boundary = new Boundary(canvas.width/width_off,canvas.height/height_off,canvas.width-canvas.width/width_off,canvas.height/height_off)
    objects.push(up_boundary)

    const down_boundary = new Boundary(canvas.width/width_off,canvas.height-canvas.height/height_off,canvas.width-canvas.width/width_off,canvas.height-canvas.height/height_off)
    objects.push(down_boundary)

    //Create goals
    const small_goal = new Goal(left_boundary.x1,(left_boundary.y1+left_boundary.y2)/2,30,50)
    objects.push(small_goal)
    smallGoal=small_goal

    const large_goal = new Goal(right_boundary.x1,(right_boundary.y1+right_boundary.y2)/2,30,100)
    objects.push(large_goal)
    largeGoal=large_goal
    //Create balls
    const w_ball1 = new White_ball(canvas.width/2,canvas.height/2-100)
    objects.push(w_ball1)
    balls.push(w_ball1)

    const w_ball2 = new White_ball(canvas.width/2-250,canvas.height/2-160)
    objects.push(w_ball2)
    balls.push(w_ball2)

    const w_ball3 = new White_ball(canvas.width/2-30,canvas.height/2-80)
    objects.push(w_ball3)
    balls.push(w_ball3)

    const w_ball4 = new White_ball(canvas.width/2-50,canvas.height/2+100)
    objects.push(w_ball4)
    balls.push(w_ball4)
   //ball near cross boundary to test path planning 
    const nearCrossBall = new White_ball(canvas.width/2 - 45, canvas.height/2 - 20);
    objects.push(nearCrossBall);
    balls.push(nearCrossBall);
   
    const whiteBall5 = new White_ball(canvas.width/2 + 120, canvas.height/2 - 130);
    objects.push(whiteBall5);
    balls.push(whiteBall5);

    const whiteBall6 = new White_ball(canvas.width/2 + 180, canvas.height/2 + 60);
    objects.push(whiteBall6);
    balls.push(whiteBall6);

    const whiteBall7 = new White_ball(canvas.width/2 - 180, canvas.height/2 + 140);
    objects.push(whiteBall7);
    balls.push(whiteBall7);

    const whiteBall8 = new White_ball(canvas.width/2 + 30, canvas.height/2 + 150);
    objects.push(whiteBall8);
    balls.push(whiteBall8);

    const testBall = new White_ball(
    canvas.width/2 + 180,
    canvas.height/2 
    );

   objects.push(testBall);
    balls.push(testBall);

    const testBall2 = new White_ball(
    canvas.width / 6 + 10,
    canvas.height / 2
    );

    objects.push(testBall2);
    balls.push(testBall2);

    const testBall3 = new White_ball(
        canvas.width / 2 + 200,
        canvas.height / 2
    );

    objects.push(testBall3);
    balls.push(testBall3);
}

main();


