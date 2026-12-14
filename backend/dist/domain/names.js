const cap = (s) => s.charAt(0).toLocaleUpperCase('it') + s.slice(1);
const norm = (s) => s.trim().toLocaleLowerCase('it');
export function displayNames(students) {
    const base = (s) => cap((s.nickname || s.firstName).trim());
    const byName = new Map();
    for (const s of students) {
        const key = norm(base(s));
        byName.set(key, [...(byName.get(key) ?? []), s]);
    }
    const result = new Map();
    for (const same of byName.values()) {
        if (same.length === 1) {
            result.set(same[0].id, base(same[0]));
            continue;
        }
        for (const s of same) {
            const surname = s.lastName.trim();
            if (!surname) {
                result.set(s.id, base(s));
                continue;
            }
            let len = 1;
            while (len < surname.length &&
                same.some((o) => o !== s && norm(o.lastName).startsWith(norm(surname.slice(0, len))))) {
                len++;
            }
            result.set(s.id, `${base(s)} ${cap(surname.slice(0, len))}.`);
        }
    }
    const seen = new Map();
    for (const [id, name] of result) {
        const n = (seen.get(norm(name)) ?? 0) + 1;
        seen.set(norm(name), n);
        if (n > 1)
            result.set(id, `${name} ${n}`);
    }
    return result;
}
//# sourceMappingURL=names.js.map