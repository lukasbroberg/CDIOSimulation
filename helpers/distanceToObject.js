export default function distanceToObject(from, to) {
    if (
        from == null ||
        to == null ||
        from.x == null ||
        from.y == null ||
        to.x == null ||
        to.y == null
    ) {
        return null;
    }

    return Math.sqrt(
        Math.pow(to.x - from.x, 2) +
        Math.pow(to.y - from.y, 2)
    );
}

