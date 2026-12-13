package binarysearch;

/**
 * 33. Search in Rotated Sorted Array (Medium)
 * https://leetcode.com/problems/search-in-rotated-sorted-array/
 *
 * There is an integer array nums sorted in ascending order (with DISTINCT values), possibly rotated at
 * an unknown pivot. Given nums after the rotation and an integer target, return the index of target if
 * it is in nums, or -1 if it is not. Must be O(log n).
 *
 * Example 1: nums = [4,5,6,7,0,1,2], target = 0 -> 4
 * Example 2: nums = [4,5,6,7,0,1,2], target = 3 -> -1
 * Example 3: nums = [1],             target = 0 -> -1
 *
 * Pattern: modified binary search. At any mid, at least ONE half is sorted. Check whether the target
 * lies inside the sorted half's range; if yes go there, otherwise go to the other half.
 */
public class P0033_SearchInRotatedSortedArray {

    /** 1. Linear scan. Time O(n). */
    public static int linear(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) if (nums[i] == target) return i;
        return -1;
    }

    /** 2. Find the rotation point (problem 153), then a normal binary search on the right piece. O(log n). */
    public static int twoPhase(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
        }
        int pivot = lo, n = nums.length;
        lo = 0; hi = n - 1;
        while (lo <= hi) {                   // binary search over "unrotated" indices
            int mid = lo + (hi - lo) / 2;
            int real = (mid + pivot) % n;
            if (nums[real] == target) return real;
            if (nums[real] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }

    /** 3. Optimal: one pass, pick the sorted half. Time O(log n), Space O(1). */
    public static int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {                         // left half [lo..mid] is sorted
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {                                             // right half [mid..hi] is sorted
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        int[][] in = {{4, 5, 6, 7, 0, 1, 2}, {4, 5, 6, 7, 0, 1, 2}, {1}, {3, 1}, {5, 1, 3}, {1, 3, 5}};
        int[] targets = {0, 3, 0, 1, 5, 5};
        int[] want = {4, -1, -1, 1, 0, 2};
        for (int i = 0; i < in.length; i++) {
            if (linear(in[i], targets[i]) != want[i]) throw new AssertionError("linear " + i);
            if (twoPhase(in[i], targets[i]) != want[i]) throw new AssertionError("twoPhase " + i);
            if (search(in[i], targets[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0033_SearchInRotatedSortedArray: all tests passed");
    }
}
