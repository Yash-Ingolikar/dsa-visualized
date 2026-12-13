package binarysearch;

/**
 * 35. Search Insert Position (Easy)
 * https://leetcode.com/problems/search-insert-position/
 *
 * Given a sorted array of distinct integers and a target value, return the index if the target is
 * found. If not, return the index where it would be if it were inserted in order. Must be O(log n).
 *
 * Example 1: nums = [1,3,5,6], target = 5 -> 2
 * Example 2: nums = [1,3,5,6], target = 2 -> 1
 * Example 3: nums = [1,3,5,6], target = 7 -> 4
 *
 * Pattern: "lower bound" binary search: first index with nums[i] >= target.
 * This template (half-open [lo, hi)) is the one to memorise: it powers First/Last Position,
 * Koko, Ship Packages and every "binary search on the answer" problem.
 */
public class P0035_SearchInsertPosition {

    /** 1. Linear: first index with nums[i] >= target. Time O(n). */
    public static int linear(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) if (nums[i] >= target) return i;
        return nums.length;
    }

    /** 2. Optimal: lower bound on [lo, hi). Time O(log n), Space O(1). */
    public static int searchInsert(int[] nums, int target) {
        int lo = 0, hi = nums.length;          // answer is somewhere in [0, n]
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < target) lo = mid + 1;   // mid is too small: answer is right of mid
            else hi = mid;                          // mid could be the answer: keep it
        }
        return lo;
    }

    public static void main(String[] args) {
        int[] nums = {1, 3, 5, 6};
        int[] targets = {5, 2, 7, 0, 1};
        int[] want = {2, 1, 4, 0, 0};
        for (int i = 0; i < targets.length; i++) {
            if (linear(nums, targets[i]) != want[i]) throw new AssertionError("linear " + i);
            if (searchInsert(nums, targets[i]) != want[i]) throw new AssertionError("optimal " + i);
        }
        System.out.println("P0035_SearchInsertPosition: all tests passed");
    }
}
