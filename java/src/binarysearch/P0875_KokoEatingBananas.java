package binarysearch;

/**
 * 875. Koko Eating Bananas (Medium)
 * https://leetcode.com/problems/koko-eating-bananas/
 *
 * Koko has n piles of bananas; pile i has piles[i] bananas. The guards return in h hours.
 * Each hour she picks a pile and eats k bananas from it (if the pile has fewer than k, she eats it all and
 * waits for the hour to end). Return the minimum integer k such that she can eat all bananas within h hours.
 *
 * Example 1: piles = [3,6,7,11], h = 8          -> 4
 * Example 2: piles = [30,11,23,4,20], h = 5     -> 30
 * Example 3: piles = [30,11,23,4,20], h = 6     -> 23
 *
 * Constraints: 1 <= piles.length <= 10^4, piles.length <= h <= 10^9, 1 <= piles[i] <= 10^9
 *
 * Pattern: BINARY SEARCH ON THE ANSWER. hours(k) only goes down as k goes up (monotonic), so the
 * yes/no question "can she finish with speed k?" looks like no no no yes yes yes. Find the first yes.
 */
public class P0875_KokoEatingBananas {

    /** Hours needed at speed k: sum of ceil(pile / k). Uses long because the sum can exceed int. */
    static long hours(int[] piles, int k) {
        long h = 0;
        for (int p : piles) h += (p + k - 1) / k;   // ceil(p / k) without floating point
        return h;
    }

    /** 1. Brute force: try k = 1, 2, 3, ... until it works. Time O(max * n). */
    public static int bruteForce(int[] piles, int h) {
        for (int k = 1; ; k++) if (hours(piles, k) <= h) return k;
    }

    /** 2. Optimal: binary search k in [1, max(piles)]. Time O(n log max), Space O(1). */
    public static int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = 0;
        for (int p : piles) hi = Math.max(hi, p);   // speed max(piles) always works (one hour per pile)
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (hours(piles, mid) <= h) hi = mid;   // fast enough: maybe slower also works
            else lo = mid + 1;                      // too slow
        }
        return lo;
    }

    public static void main(String[] args) {
        int[][] in = {{3, 6, 7, 11}, {30, 11, 23, 4, 20}, {30, 11, 23, 4, 20}, {1}, {312884470}};
        int[] hs = {8, 5, 6, 1, 312884469};
        int[] want = {4, 30, 23, 1, 2};
        for (int i = 0; i < in.length; i++) {
            if (i < 4 && bruteForce(in[i], hs[i]) != want[i]) throw new AssertionError("brute " + i);
            if (minEatingSpeed(in[i], hs[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0875_KokoEatingBananas: all tests passed");
    }
}
