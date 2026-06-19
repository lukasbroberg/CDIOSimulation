export default function distanceToObject(from, to){

    if(!from.x || !from.y || !to.y || !to.x){
        return null;
    }

    var d = Math.sqrt(Math.pow(to.x-from.x,2)+Math.pow(to.y-from.y,2))
    return d;
}