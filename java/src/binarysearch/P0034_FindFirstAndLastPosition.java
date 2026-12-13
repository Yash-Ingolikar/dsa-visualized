package binarysearch;

import java.util.Arrays;

/**
 * 34. Find First and Last Position of Element in Sorted Array (Medium)
 * https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/
 *
 * Given an array of integers nums sorted in non-decreasing order, find the starting and ending position
 * of a given target value. If target is not found, return [-1, -1]. Must be O(log n).
 *
 * Example 1: nums = [5,7,7,8,8,10], target = 8 -> [3,4]
 * Example 2: nums = [5,7,7,8,8,10], target = 6 -> [-1,-1]
 * Example 3: nums = [],             target = 0 -> [-1,-1]
 *
 * Pattern: two boundary searches. first = lowerBound(target), last = lowerBound(target + 1) - 1.
 */
public class P0034_FindFirstAndLastPosition {

    /** 1. Linear scan. Time O(n). */
    public static int[] linear(int[] nums, int target) {
        int first = -1, last = -1;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] == target) {
                if (first == -1) first = i;
                last = i;
            }
        }
        return new int[]{first, last};
    }

    /** 2. Find any match with binary search, then expand outwards. O(log n + k): O(n) when all equal. */
    public static int[] expand(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1, hit = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) { hit = mid; break; }
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        if (hit == -1) return new int[]{-1, -1};
        int l = hit, r = hit;
        while (l > 0 && nums[l - 1] == target) l--;
        while (r < nums.length - 1 && nums[r + 1] == target) r++;
        return new int[]{l, r};
    }

    /** 3. Optimal: two lower-bound searches. Time O(log n), Space O(1). */
    public static int[] searchRange(int[] nums, int target) {
        int first = lowerBound(nums, target);
        if (first == nums.length || nums[first] != target) return new int[]{-1, -1};
        int last = lowerBound(nums, target + 1) - 1;
        return new int[]{first, last};
    }

    /** First index i with nums[i] >= x (or nums.length). */
    static int lowerBound(int[] nums, int x) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < x) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    public static void main(String[] args) {
        int[][] in = {{5, 7, 7, 8, 8, 10}, {5, 7, 7, 8, 8, 10}, {}, {2, 2, 2, 2}, {1}};
        int[] targets = {8, 6, 0, 2, 1};
        int[][] want = {{3, 4}, {-1, -1}, {-1, -1}, {0, 3}, {0, 0}};
        for (int i = 0; i < in.length; i++) {
            if (!Arrays.equals(linear(in[i], targets[i]), want[i])) throw new AssertionError("linear " + i);
            if (!Arrays.equals(expand(in[i], targets[i]), want[i])) throw new AssertionError("expand " + i);
            if (!Arrays.equals(searchRange(in[i], targets[i]), want[i])) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0034_FindFirstAndLastPosition: all tests passed");
    }
}
