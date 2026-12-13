package twopointers;

import java.util.Arrays;

/**
 * 88. Merge Sorted Array (Easy)
 * https://leetcode.com/problems/merge-sorted-array/
 *
 * You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers
 * m and n, the number of elements in nums1 and nums2 respectively. Merge nums2 into nums1 as one
 * sorted array, in place. nums1 has length m + n: the first m elements are real, the last n are 0
 * and should be ignored (they are the space for nums2).
 *
 * Example 1: nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3 -> [1,2,2,3,5,6]
 * Example 2: nums1 = [1], m = 1, nums2 = [], n = 0                -> [1]
 * Example 3: nums1 = [0], m = 0, nums2 = [1], n = 1               -> [1]
 *
 * Constraints: nums1.length == m + n, nums2.length == n, 0 <= m, n <= 200.
 * Follow up: can you do it in O(m + n) time?
 *
 * Pattern: two pointers over two inputs, merging from the BACK so nothing gets overwritten.
 */
public class P0088_MergeSortedArray {

    /** 1. Brute force: append nums2 into the free space, then sort. Time O((m+n) log(m+n)), Space O(1) extra (sort aside). */
    public static void bruteForce(int[] nums1, int m, int[] nums2, int n) {
        for (int j = 0; j < n; j++) nums1[m + j] = nums2[j];
        Arrays.sort(nums1);
    }

    /** 2. Merge from the front into a copy. Time O(m+n), Space O(m) for the copy. */
    public static void frontWithCopy(int[] nums1, int m, int[] nums2, int n) {
        int[] a = Arrays.copyOf(nums1, m);
        int i = 0, j = 0, k = 0;
        while (i < m && j < n) nums1[k++] = a[i] <= nums2[j] ? a[i++] : nums2[j++];
        while (i < m) nums1[k++] = a[i++];
        while (j < n) nums1[k++] = nums2[j++];
    }

    /**
     * 3. Optimal: merge from the back. Time O(m+n), Space O(1).
     * The tail of nums1 is empty, so writing the LARGEST remaining element there never overwrites unread data.
     */
    public static void merge(int[] nums1, int m, int[] nums2, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (j >= 0) {
            if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
            else nums1[k--] = nums2[j--];
        }
        // Anything left in nums1[0..i] is already in place.
    }

    public static void main(String[] args) {
        int[][] a = {{1, 2, 3, 0, 0, 0}, {1}, {0}, {4, 5, 6, 0, 0, 0}, {2, 0}};
        int[] ms = {3, 1, 0, 3, 1};
        int[][] b = {{2, 5, 6}, {}, {1}, {1, 2, 3}, {1}};
        int[][] want = {{1, 2, 2, 3, 5, 6}, {1}, {1}, {1, 2, 3, 4, 5, 6}, {1, 2}};
        for (int t = 0; t < a.length; t++) {
            int[] x = a[t].clone(); bruteForce(x, ms[t], b[t], b[t].length); check(x, want[t]);
            x = a[t].clone(); frontWithCopy(x, ms[t], b[t], b[t].length); check(x, want[t]);
            x = a[t].clone(); merge(x, ms[t], b[t], b[t].length); check(x, want[t]);
        }
        System.out.println("P0088_MergeSortedArray: all tests passed");
    }

    private static void check(int[] got, int[] want) {
        if (!Arrays.equals(got, want)) throw new AssertionError("got " + Arrays.toString(got) + ", want " + Arrays.toString(want));
    }
}
