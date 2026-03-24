import java.util.*;

public class Solution {
    public static int[] removeDuplicates(int[] arr) {
        int j = 0;
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] != arr[j]) {
                j++;
                arr[j] = arr[i];
            }
        }
        int[] result = new int[j + 1];
        for (int i = 0; i <= j; i++) {
            result[i] = arr[i];
        }
        return result;
    }

    public static void main(String[] args) {
        int[] arr = {1, 1, 2};
        int[] result = removeDuplicates(arr);
        for (int x : result) System.out.print(x + " ");
    }
}
