export function isDeepStrictEqual(a, b) {
    if (a === b)
        return true;

    if (typeof a !== typeof b)
        return false;

    if (typeof a !== 'object' || !a || !b)
        return false;

    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);

    if (aKeys.length !== bKeys.length)
        return false;

    return aKeys.every((key) => isDeepStrictEqual(a[key], b[key]));
}
