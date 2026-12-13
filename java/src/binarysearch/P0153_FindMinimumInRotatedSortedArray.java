package binarysearch;

/**
 * 153. Find Minimum in Rotated Sorted Array (Medium)
 * https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/
 *
 * Suppose an array of length n sorted in ascending order is rotated between 1 and n times.
 * For example [0,1,2,4,5,6,7] might become [4,5,6,7,0,1,2] (rotated 4 times).
 * Given the sorted rotated array nums of UNIQUE elements, return the minimum element. Must be O(log n).
 *
 * Example 1: nums = [3,4,5,1,2]       -> 1
 * Example 2: nums = [4,5,6,7,0,1,2]   -> 0
 * Example 3: nums = [11,13,15,17]     -> 11
 *
 * Pattern: binary search on a property. Compare nums[mid] with nums[hi]:
 *   nums[mid] > nums[hi]  -> the drop (minimum) is strictly right of mid
 *   nums[mid] <= nums[hi] -> mid..hi is sorted, so the minimum is at mid or left of it
 */
public class P0153_FindMinimumInRotatedSortedArray {

    /** 1. Linear scan. Time O(n). */
    public static int linear(int[] nums) {
        int min = nums[0];
        for (int x : nums) min = Math.min(min, x);
        return min;
    }

    /** 2. Optimal: binary search against the right end. Time O(log n), Space O(1). */
    public static int findMin(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1;   // rotation point is to the right
            else hi = mid;                            // mid could be the minimum
        }
        return nums[lo];
    }

    public static void main(String[] args) {
        int[][] in = {{3, 4, 5, 1, 2}, {4, 5, 6, 7, 0, 1, 2}, {11, 13, 15, 17}, {2, 1}, {1}};
        int[] want = {1, 0, 11, 1, 1};
        for (int i = 0; i < in.length; i++) {
            if (linear(in[i]) != want[i] || findMin(in[i]) != want[i]) throw new AssertionError("case " + i);
        }
        System.out.println("P0153_FindMinimumInRotatedSortedArray: all tests passed");
    }
}
