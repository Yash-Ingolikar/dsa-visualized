package arrayshashing;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * 128. Longest Consecutive Sequence (Medium)
 * https://leetcode.com/problems/longest-consecutive-sequence/
 *
 * Given an unsorted array of integers nums, return the length of the longest consecutive elements
 * sequence. You must write an algorithm that runs in O(n) time.
 *
 * Example 1: nums = [100,4,200,1,3,2]       -> 4   (1,2,3,4)
 * Example 2: nums = [0,3,7,2,5,8,4,6,0,1]   -> 9
 *
 * Constraints: 0 <= nums.length <= 10^5, -10^9 <= nums[i] <= 10^9
 *
 * Pattern: HashSet + only start counting at the BEGINNING of a run (x-1 not in the set).
 */
public class P0128_LongestConsecutiveSequence {

    /** 1. Brute force: from every x, count up while x+1 exists (linear search). Time O(n^3) worst case. */
    public static int bruteForce(int[] nums) {
        int best = 0;
        for (int x : nums) {
            int len = 1;
            while (contains(nums, x + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }

    /** 2. Sort, then count runs (skipping duplicates). Time O(n log n), Space O(1) extra. */
    public static int sorting(int[] nums) {
        if (nums.length == 0) return 0;
        int[] a = nums.clone();
        Arrays.sort(a);
        int best = 1, run = 1;
        for (int i = 1; i < a.length; i++) {
            if (a[i] == a[i - 1]) continue;
            run = a[i] == a[i - 1] + 1 ? run + 1 : 1;
            best = Math.max(best, run);
        }
        return best;
    }

    /**
     * 3. Optimal: HashSet. Time O(n), Space O(n).
     * Only start counting from x if x-1 is NOT in the set (x is the start of a run).
     * Then every number is visited by at most one counting walk: O(n) total.
     */
    public static int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : set) {
            if (set.contains(x - 1)) continue;   // not a start
            int len = 1;
            while (set.contains(x + len)) len++;
            best = Math.max(best, len);
        }
        return best;
    }

    private static boolean contains(int[] a, int v) {
        for (int x : a) if (x == v) return true;
        return false;
    }

    public static void main(String[] args) {
        int[][] in = {{100, 4, 200, 1, 3, 2}, {0, 3, 7, 2, 5, 8, 4, 6, 0, 1}, {}, {1, 2, 0, 1}, {9, 1, -3, 2, 4, 8, 3, -1, 6, -2, -4, 7}};
        int[] want = {4, 9, 0, 3, 4};
        for (int i = 0; i < in.length; i++) {
            if (bruteForce(in[i]) != want[i]) throw new AssertionError("brute " + i);
            if (sorting(in[i]) != want[i]) throw new AssertionError("sort " + i);
            if (longestConsecutive(in[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0128_LongestConsecutiveSequence: all tests passed");
    }
}
