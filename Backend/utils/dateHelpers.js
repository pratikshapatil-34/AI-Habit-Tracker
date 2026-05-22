import { format,subDays,startOfWeek,endOfWeek,eachDayOfInterval } from "date-fns";

export const toDateKeys = (date) => format(date, "yyyy-MM-dd");

export const TodayKey = () => toDateKeys(new Date());

export const last90Days = () => {
    const end = new Date();
    const start = subDays(end, 89);
    return eachDayOfInterval({ start, end }).map(toDateKeys);
};

export const currentWeekKeys = () => {
    const now  = new Date();
    const start = startOfWeek(now, { weekStartsOn: 1 });
    const end = endOfWeek(now, { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end }).map(toDateKeys);
};

export const lastNDays = (num) => {
    const end = new Date();
    const start = subDays(end, num - 1);
    return eachDayOfInterval({ start, end }).map(toDateKeys);
};

export const calcStreak = (SourceBuffer = []) => {
    const sortedDaysKeys = Array.isArray(SourceBuffer) ? SourceBuffer : [];
    if (sortedDaysKeys.length === 0) return { current: 0, longest: 0 };

    const set = new Set(sortedDaysKeys);
    const today = TodayKey();

    let current = 0;
    if (set.has(today)) {
        let cursor = new Date();
        while (set.has(toDateKeys(cursor))) {
            current += 1;
            cursor = subDays(cursor, 1);
        }
    }

    const sortedAsc = [...new Set(sortedDaysKeys)].sort();
    let longest = 0;
    let run = 0;
    let prev = null;

    for (const day of sortedAsc) {
        if (prev) {
            const d = new Date(day);
            const p = new Date(prev);
            const diff = (d - p) / (1000 * 60 * 60 * 24);
            if (diff === 1) {
                run += 1;
            } else {
                run = 1;
            }
        } else {
            run = 1;
        }
        if (run > longest) longest = run;
        prev = day;
    }

    return { current, longest };
};
        