package twopointers;

import java.util.Arrays;

/**
 * 75. Sort Colors (Medium)
 * https://leetcode.com/problems/sort-colors/
 *
 * Given an array nums with n objects colored red, white, or blue, sort them in-place so that objects of
 * the same color are adjacent, with the colors in the order red, white, and blue.
 * We use the integers 0, 1, and 2 to represent red, white, and blue. You must not use the library sort.
 *
 * Example 1: nums = [2,0,2,1,1,0] -> [0,0,1,1,2,2]
 * Example 2: nums = [2,0,1]       -> [0,1,2]
 *
 * Constraints: 1 <= n <= 300, nums[i] is 0, 1, or 2.
 * Follow up: one-pass algorithm using only constant extra space?
 *
 * Pattern: three pointers (Dutch National Flag partition by Dijkstra).
 */
public class P0075_SortColors {

    /** 1. Any comparison sort (not allowed, but the baseline). Time O(n log n). */
    public static void bruteForce(int[] nums) {
        Arrays.sort(nums);
    }

    /** 2. Counting sort: count 0s, 1s, 2s, then overwrite. Time O(n) with two passes, Space O(1). */
    public static void countingSort(int[] nums) {
        int[] count = new int[3];
        for (int x : nums) count[x]++;
        int k = 0;
        for (int color = 0; color < 3; color++)
            for (int c = 0; c < count[color]; c++) nums[k++] = color;
    }

    /**
     * 3. Optimal: Dutch National Flag, one pass, O(1) space.
     * Invariant: [0, low) are 0s, [low, mid) are 1s, (high, n-1] are 2s, [mid, high] unknown.
     */
    public static void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) {
                swap(nums, low, mid);
                low++;
                mid++;
            } else if (nums[mid] == 1) {
                mid++;
            } else {
                swap(nums, mid, high);
                high--;          // don't advance mid: the value swapped in from high is still unknown
            }
        }
    }

    private static void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }

    public static void main(String[] args) {
        int[][] in = {{2, 0, 2, 1, 1, 0}, {2, 0, 1}, {0}, {1, 1}, {2, 2, 0, 0, 1, 2, 0}};
        for (int[] a : in) {
            int[] want = a.clone(); Arrays.sort(want);
            int[] x = a.clone(); bruteForce(x); check(x, want);
            x = a.clone(); countingSort(x); check(x, want);
            x = a.clone(); sortColors(x); check(x, want);
        }
        System.out.println("P0075_SortColors: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
