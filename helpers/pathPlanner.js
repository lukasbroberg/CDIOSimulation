/*************************************************

PATH PLANNER FOR GOLFBOT

Responsibilities:

1. Keep robot away from walls

2. Keep robot away from cross

3. Handle balls near the cross

4. Generate safe navigation points

*************************************************/
const DEFAULTS = { 
    robotSafetyMargin: 55, 
    wallBallThreshold: 80, 
    nearCrossDistance: 110, 
    crossSafetyRadius: 90, 
    approachDistance: 75, 
    waypointOffset: 120 };
   // Calculates the Euclidean distance between two points 
export function distance(a, b) {
     return Math.hypot(b.x - a.x, b.y - a.y);
}
//keep a point inside the safe area of the field
//Prevents the robot from driving too close to the walls.
export function clampToField(
    point, 
    field, margin = DEFAULTS.robotSafetyMargin) { return { x: Math.max(field.left + margin, Math.min(field.right - margin, point.x)), y: Math.max(field.top + margin, Math.min(field.bottom - margin, point.y)) }; }
// returns a point that is certain distance away from the ball in the direction of the cross, this is used to approach the ball without colliding with the cross boundary

//Generates a safe approach point for balls near the cross
export function getApproachPoint(ball, cross, approachDistance) {
    const dx = ball.x - cross.x;
    const dy = ball.y - cross.y;
    const len = Math.sqrt(dx * dx + dy * dy);

    if (len === 0) {
        return { x: ball.x, y: ball.y };
    }

    return {
        x: ball.x + (dx / len) * approachDistance,
        y: ball.y + (dy / len) * approachDistance
    };
}
// classifies a ball as "nearCross" or "normal" based on its distance to the cross, this can be used to decide how to approach the ball
export function classifyBall(ball, cross) {
    const dx = ball.x - cross.x;
    const dy = ball.y - cross.y;
    const d = Math.sqrt(dx * dx + dy * dy);

    const nearCrossDistance = 110;

    if (d < nearCrossDistance) {
        return "nearCross";
}

    return "normal";
}
// checks if the direct path from the robot to the ball is blocked by the cross boundary, this can be used to decide if we need to take a detour around the cross
export function pathBlockedByCross(robot, ball,cross) {
    const dx = ball.x -robot.x;
    const dy = ball.y -robot.y;

    const lineLengthSquared = dx * dx + dy * dy;

    if ( lineLengthSquared === 0) {
        return false;

    }
    let t = 
        ((cross.x - robot.x) * dx + (cross.y - robot.y) * dy) / lineLengthSquared;
    t = Math.max(0, Math.min(1, t));

    const closestPoint = {
        x: robot.x + t * dx,
        y: robot.y + t * dy
    };
     //  65  cm is the temprorary safety distance arround the cross. 
    // If the robot' path enters this area, we consider the path blocked.
    const distanceToCross = Math.sqrt((closestPoint.x - cross.x) ** 2 + (closestPoint.y - cross.y) ** 2);
    const crossSafetyRadius = 90;

    return distanceToCross < crossSafetyRadius;
}

/*
Purpose:
Create a waypoint around the cross when the direct path is blocked.
*/
export function createCrossWaypoint(robot, target, cross, field) {
    const offset = DEFAULTS.waypointOffset;

    const waypointOptions = [
        { x: cross.x - offset, y: cross.y - offset },
        { x: cross.x + offset, y: cross.y - offset },
        { x: cross.x - offset, y: cross.y + offset },
        { x: cross.x + offset, y: cross.y + offset }
    ];

    const safeOptions = waypointOptions
        .map(point => clampToField(point, field, DEFAULTS.robotSafetyMargin))
        .filter(point =>
            !pathBlockedByCross(robot, point, cross) &&
            !pathBlockedByCross(point, target, cross)
        );

    const options = safeOptions.length > 0
        ? safeOptions
        : waypointOptions.map(point =>
            clampToField(point, field, DEFAULTS.robotSafetyMargin)
        );

    options.sort((a, b) => {
        const costA = distance(robot, a) + distance(a, target);
        const costB = distance(robot, b) + distance(b, target);
        return costA - costB;
    });

    return options[0];
}
// Build a safe path from robot to target
export function buildPath(robot, target, cross, field) {
    const wallMargin = 55;
    const approachDistance = 75;
    const wallThreshold = 80;

    let finalTarget = target;

    const nearWall =
        target.x < field.left + wallThreshold ||
        target.x > field.right - wallThreshold ||
        target.y < field.top + wallThreshold ||
        target.y > field.bottom - wallThreshold;

    if (nearWall) {
        finalTarget = clampToField(target, field, wallThreshold);
    }

    const ballType = classifyBall(target, cross);

    if (ballType === "nearCross") {
        finalTarget = clampToField(
            getApproachPoint(target, cross, approachDistance),
            field,
            wallMargin
        );
    }

    const path = [];

    if (pathBlockedByCross(robot, finalTarget, cross)) {
        const waypoint = createCrossWaypoint(robot, finalTarget, cross, field);
        path.push(waypoint);
    }

    path.push(finalTarget);

    if (finalTarget !== target) {
        path.push(target);
    }

    return path;
}
// getPathCost 
export function getPathCost(path, start) {
    if (!path || path.length === 0) {
        return Infinity;
    }

    let cost = distance(start, path[0]);

    for (let i = 1; i < path.length; i++) {
        cost += distance(path[i - 1], path[i]);
    }

    return cost;
} 


 