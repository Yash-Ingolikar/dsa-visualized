package binarysearch;

/**
 * 704. Binary Search (Easy)
 * https://leetcode.com/problems/binary-search/
 *
 * Given an array of integers nums which is sorted in ascending order, and an integer target, write a
 * function to search target in nums. If target exists, return its index. Otherwise, return -1.
 * You must write an algorithm with O(log n) runtime complexity.
 *
 * Example 1: nums = [-1,0,3,5,9,12], target = 9 -> 4
 * Example 2: nums = [-1,0,3,5,9,12], target = 2 -> -1
 *
 * Constraints: 1 <= nums.length <= 10^4, all values unique, sorted ascending.
 *
 * Pattern: classic binary search on a closed interval [lo, hi].
 */
public class P0704_BinarySearch {

    /** 1. Linear scan. Time O(n), Space O(1). */
    public static int linear(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) if (nums[i] == target) return i;
        return -1;
    }

    /** 2. Optimal: iterative binary search. Time O(log n), Space O(1). */
    public static int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;      // avoids int overflow of (lo + hi)
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    /** 3. Recursive version (same complexity, O(log n) stack). */
    public static int recursive(int[] nums, int target, int lo, int hi) {
        if (lo > hi) return -1;
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        return nums[mid] < target ? recursive(nums, target, mid + 1, hi) : recursive(nums, target, lo, mid - 1);
    }

    public static void main(String[] args) {
        int[] nums = {-1, 0, 3, 5, 9, 12};
        int[] targets = {9, 2, -1, 12, 13};
        int[] want = {4, -1, 0, 5, -1};
        for (int i = 0; i < targets.length; i++) {
            if (linear(nums, targets[i]) != want[i]) throw new AssertionError("linear " + i);
            if (search(nums, targets[i]) != want[i]) throw new AssertionError("iterative " + i);
            if (recursive(nums, targets[i], 0, nums.length - 1) != want[i]) throw new AssertionError("recursive " + i);
        }
        System.out.println("P0704_BinarySearch: all tests passed");
    }
}
