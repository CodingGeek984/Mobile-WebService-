export function getDistanceFromLatLonInKm(latitude1, longitude1, latitude2, longitude2) {
    const earthRadius = 6371;
    const latitudeDistance = deg2rad(latitude2 - latitude1);
    const longitudeDistance = deg2rad(longitude2 - longitude1);
    const a =
        Math.sin(latitudeDistance / 2) * Math.sin(latitudeDistance / 2) +
        Math.cos(deg2rad(latitude1)) *
            Math.cos(deg2rad(latitude2)) *
            Math.sin(longitudeDistance / 2) *
            Math.sin(longitudeDistance / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return earthRadius * c;
}

export function deg2rad(deg) {
    return deg * (Math.PI / 180);
}
