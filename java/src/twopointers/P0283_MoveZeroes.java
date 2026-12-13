package twopointers;

import java.util.Arrays;

/**
 * 283. Move Zeroes (Easy)
 * https://leetcode.com/problems/move-zeroes/
 *
 * Given an integer array nums, move all 0's to the end of it while maintaining the relative order
 * of the non-zero elements. You must do this in-place without making a copy of the array.
 *
 * Example 1: nums = [0,1,0,3,12] -> [1,3,12,0,0]
 * Example 2: nums = [0]          -> [0]
 *
 * Constraints: 1 <= nums.length <= 10^4, -2^31 <= nums[i] <= 2^31 - 1
 * Follow up: could you minimize the total number of operations done?
 *
 * Pattern: same-direction two pointers ("read" pointer scans, "write" pointer marks where the next keeper goes).
 */
public class P0283_MoveZeroes {

    /** 1. Brute force: copy non-zeros into a new array, then fill zeros. Time O(n), Space O(n). Breaks the in-place rule. */
    public static void bruteForce(int[] nums) {
        int[] copy = new int[nums.length];
        int k = 0;
        for (int x : nums) if (x != 0) copy[k++] = x;
        System.arraycopy(copy, 0, nums, 0, nums.length); // rest of copy is already 0
    }

    /** 2. Bubble each zero to the end, like one pass of bubble sort per zero. Time O(n^2), Space O(1). */
    public static void bubble(int[] nums) {
        for (int i = nums.length - 1; i >= 0; i--) {
            if (nums[i] != 0) continue;
            for (int j = i; j + 1 < nums.length && nums[j + 1] != 0; j++) {
                int tmp = nums[j]; nums[j] = nums[j + 1]; nums[j + 1] = tmp;
            }
        }
    }

    /** 3. Two passes: write non-zeros forward, then fill the tail with zeros. Time O(n), Space O(1). */
    public static void writeThenFill(int[] nums) {
        int write = 0;
        for (int x : nums) if (x != 0) nums[write++] = x;
        while (write < nums.length) nums[write++] = 0;
    }

    /**
     * 4. Optimal: one pass with swaps. Time O(n), Space O(1), fewest writes when there are few zeros.
     * Invariant: everything before `write` is non-zero in original order; nums[write..read-1] are zeros.
     */
    public static void moveZeroes(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                int tmp = nums[write];
                nums[write] = nums[read];
                nums[read] = tmp;
                write++;
            }
        }
    }

    public static void main(String[] args) {
        int[][] in = {{0, 1, 0, 3, 12}, {0}, {1, 2, 3}, {0, 0, 1}, {4, 0, 0, -2, 0, 7}};
        int[][] want = {{1, 3, 12, 0, 0}, {0}, {1, 2, 3}, {1, 0, 0}, {4, -2, 7, 0, 0, 0}};
        for (int i = 0; i < in.length; i++) {
            int[] a = in[i].clone(); bruteForce(a); check(a, want[i]);
            a = in[i].clone(); bubble(a); check(a, want[i]);
            a = in[i].clone(); writeThenFill(a); check(a, want[i]);
            a = in[i].clone(); moveZeroes(a); check(a, want[i]);
        }
        System.out.println("P0283_MoveZeroes: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
