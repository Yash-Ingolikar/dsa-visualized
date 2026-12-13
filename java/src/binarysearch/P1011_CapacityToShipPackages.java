package binarysearch;

/**
 * 1011. Capacity To Ship Packages Within D Days (Medium)
 * https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/
 *
 * A conveyor belt has packages that must be shipped from one port to another within `days` days.
 * The i-th package has weight weights[i]. Each day, we load the ship with packages IN ORDER. We may not
 * load more weight than the ship's capacity. Return the least weight capacity that ships everything
 * within `days` days.
 *
 * Example 1: weights = [1,2,3,4,5,6,7,8,9,10], days = 5 -> 15
 * Example 2: weights = [3,2,2,4,1,4], days = 3            -> 6
 * Example 3: weights = [1,2,3,1,1], days = 4              -> 3
 *
 * Constraints: 1 <= days <= weights.length <= 5 * 10^4, 1 <= weights[i] <= 500
 *
 * Pattern: binary search on the answer over [max(weights), sum(weights)] with a greedy feasibility check.
 */
public class P1011_CapacityToShipPackages {

    /** Greedy: fill each day as much as possible; count days needed for this capacity. */
    static int daysNeeded(int[] weights, int capacity) {
        int days = 1, load = 0;
        for (int w : weights) {
            if (load + w > capacity) { days++; load = 0; }
            load += w;
        }
        return days;
    }

    /** 1. Brute force: try capacities from max(weights) upward. Time O(sum * n). */
    public static int bruteForce(int[] weights, int days) {
        int cap = 0;
        for (int w : weights) cap = Math.max(cap, w);
        while (daysNeeded(weights, cap) > days) cap++;
        return cap;
    }

    /** 2. Optimal: binary search capacity. Time O(n log(sum)), Space O(1). */
    public static int shipWithinDays(int[] weights, int days) {
        int lo = 0, hi = 0;
        for (int w : weights) { lo = Math.max(lo, w); hi += w; }   // must fit the heaviest; one day fits all
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (daysNeeded(weights, mid) <= days) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    public static void main(String[] args) {
        int[][] in = {{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, {3, 2, 2, 4, 1, 4}, {1, 2, 3, 1, 1}, {10}};
        int[] ds = {5, 3, 4, 1};
        int[] want = {15, 6, 3, 10};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i], ds[i]) != want[i]) throw new AssertionError("brute " + i);
            if (shipWithinDays(in[i], ds[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P1011_CapacityToShipPackages: all tests passed");
    }
}
