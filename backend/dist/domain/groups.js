export function groupCount(present, format) {
    if (present <= 0)
        return 0;
    switch (format) {
        case 'pairs':
            return Math.max(1, Math.floor(present / 2));
        case 'fours':
            return Math.ceil(present / 4);
        case 'halves':
            return Math.min(2, present);
        case 'thirds':
            return Math.min(3, present);
    }
}
export function makeGroups(studentIds, format) {
    const count = groupCount(studentIds.length, format);
    if (!count)
        return [];
    const size = Math.floor(studentIds.length / count);
    const bigger = studentIds.length % count;
    let from = 0;
    return Array.from({ length: count }, (_, i) => {
        const to = from + size + (i < bigger ? 1 : 0);
        const group = { id: `g${i + 1}`, studentIds: studentIds.slice(from, to), station: i };
        from = to;
        return group;
    });
}
//# sourceMappingURL=groups.js.map