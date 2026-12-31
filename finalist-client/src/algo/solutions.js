// Two Sum in every language the platform runs. Python, JavaScript, C and C++ pass all of the judge's tests; Java has not been run.
export const SOLUTIONS = [
  { lang: 'python', name: 'Python', file: 'two_sum.py', code: `n, target = map(int, input().split())
nums = list(map(int, input().split()))

seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        print(seen[target - x], i)
        break
    seen[x] = i` },
  { lang: 'cpp', name: 'C++', file: 'two_sum.cpp', code: `#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n, target, x;
    cin >> n >> target;
    unordered_map<long long, int> seen;
    for (int i = 0; i < n; i++) {
        cin >> x;
        if (seen.count(target - x)) {
            cout << seen[target - x] << " " << i;
            return 0;
        }
        seen[x] = i;
    }
}` },
  { lang: 'java', name: 'Java', file: 'Solution.java', code: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt(), target = in.nextInt();
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int x = in.nextInt();
            if (seen.containsKey(target - x)) {
                System.out.println(seen.get(target - x) + " " + i);
                return;
            }
            seen.put(x, i);
        }
    }
}` },
  { lang: 'js', name: 'JavaScript', file: 'two_sum.js', code: `const [first, second] = require('fs')
    .readFileSync(0, 'utf8').trim().split('\\n');
const target = Number(first.split(' ')[1]);

const seen = new Map();
second.split(' ').map(Number).forEach((x, i) => {
    if (seen.has(target - x)) {
        console.log(seen.get(target - x), i);
    }
    seen.set(x, i);
});` },
  { lang: 'c', name: 'C', file: 'two_sum.c', code: `#include <stdio.h>
#define SLOTS 262144

long key[SLOTS]; int at[SLOTS];

int find(long x) {
    unsigned h = (unsigned)x * 2654435761u % SLOTS;
    while (at[h] && key[h] != x) h = (h + 1) % SLOTS;
    return h;
}

int main() {
    long n, target, x;
    scanf("%ld %ld", &n, &target);
    for (int i = 0; i < n; i++) {
        scanf("%ld", &x);
        int h = find(target - x);
        if (at[h]) { printf("%d %d", at[h] - 1, i); return 0; }
        h = find(x);
        key[h] = x; at[h] = i + 1;
    }
}` },
];
